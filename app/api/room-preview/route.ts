import { allowedView } from "@/lib/remote-view";
import { isIP } from "node:net";
import { randomUUID } from "node:crypto";
import { getCache } from "@vercel/functions";
import { checkBotId } from "botid/server";
import { guideSource, looksLikeListing } from "@/lib/guest-guide-start";
import type { RoomPreview } from "@/lib/room-preview";
import type { Generated } from "@/app/(marketing)/airbnb-welcome-book-generator/draft";

export const dynamic = "force-dynamic";
export const preferredRegion = "iad1";
export const maxDuration = 180;
const api = (process.env.NEXT_PUBLIC_API_URL || "https://api.piads.co").replace(
  /\/$/,
  "",
);
// Next dev recompiles the route when a second page is opened. Keep its
// in-memory fallback across those reloads. Hosted requests use Runtime Cache.
const dev = globalThis as typeof globalThis & {
  roomCache?: ReturnType<typeof getCache>;
};
const cache = dev.roomCache ?? getCache({ namespace: "room-preview-v1" });
if (process.env.NODE_ENV === "development") dev.roomCache = cache;
const ttl = 1800;
const respond = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
type Credit = { displayName: string };
type Result = Generated & { background_authors?: Credit[] };

function project(data: Result): Omit<RoomPreview, "key"> {
  const { listing, location } = data;
  const title =
    listing?.title ||
    (location.city ? "Your stay in " + location.city : "Your rental");
  const photo = listing?.photos?.[0]?.url;
  const artwork = photo || data.background_url || "";
  const picks = data.picks.slice(0, 8).map(
    (
      pick: Generated["picks"][number] & {
        map_url?: string;
        photo_authors?: Credit[];
      },
    ) => ({
      place_id: pick.place_id,
      name: pick.name,
      blurb: pick.blurb,
      rating: pick.rating,
      photo_url: pick.photo_url,
      map_url: pick.map_url,
      closes_at: pick.closes_at,
      credit: pick.photo_authors?.map((a) => a.displayName).join(", "),
    }),
  );
  const message = picks.length
    ? "Make yourself at home. Explore a few local favorites during your stay."
    : "Make yourself at home. Enjoy your stay!";
  const checkout = "Check your booking for checkout details.";
  const notes =
    listing?.rules?.slice(0, 8).map((rule) => rule.slice(0, 500)) ?? [];
  const credit = photo
    ? ""
    : data.background_authors?.map((a) => a.displayName).join(", ") || "";
  return {
    credit,
    listingPhoto: !!photo,
    tv: {
      property_name: title,
      guest_name: "",
      welcome_message: message,
      checkout_text: checkout,
      background_url: artwork || null,
      streaming: true,
      utc_offset_minutes: data.utc_offset_minutes,
      weather: data.weather,
      picks,
    },
    phone: {
      property_name: title,
      guest_name: "",
      welcome_message: message,
      checkout_text: checkout,
      design: { style: "illustrated", artwork_url: artwork },
      wifi: { ssid: "", password: "", security: "WPA" },
      house_notes: notes,
      picks,
      credit,
    },
  };
}

export async function POST(request: Request) {
  if (
    request.headers.get("origin") !== new URL(request.url).origin ||
    !request.headers.get("content-type")?.startsWith("application/json") ||
    Number(request.headers.get("content-length")) > 8192
  ) {
    return respond({ error: "Please retry from the PiAds homepage." }, 403);
  }
  const body = await request.json().catch(() => null);
  if (body?.sample === true) {
    try {
      if (!(await checkBotId()).isHuman) return respond({}, 403);
      const key = randomUUID();
      await cache.set(
        key,
        { sample: true, expires: Date.now() + ttl * 1000 },
        { ttl, name: "Sample remote" },
      );
      return respond({ key });
    } catch {
      return respond({}, 503);
    }
  }
  if (typeof body?.source !== "string" || body.source.length > 2048)
    return respond(
      { error: "Enter a rental address or an Airbnb listing link." },
      400,
    );
  let address: string;
  try {
    address = guideSource(body.source);
  } catch (error) {
    return respond({ error: (error as Error).message }, 400);
  }
  const listing = looksLikeListing(address);
  if (listing && body.authorized !== true)
    return respond(
      {
        error:
          "Confirm you manage this listing and can use its photos and text.",
      },
      422,
    );
  try {
    if (!(await checkBotId()).isHuman)
      return respond(
        {
          error:
            "We couldn’t verify this browser. Reload the page and try again.",
        },
        403,
      );
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (listing) {
      // Trust only the Vercel edge address, never a client-supplied preview header.
      const ip = request.headers.get("x-vercel-forwarded-for")?.trim();
      const key = process.env.GUEST_PREVIEW_PROXY_KEY;
      if (!process.env.VERCEL || !ip || !isIP(ip) || !key || key.length < 32)
        return respond(
          {
            listingPaused: true,
            error:
              "Airbnb imports are temporarily paused. Use your street address instead.",
          },
          503,
        );
      headers["x-piads-preview-key"] = key;
      headers["x-piads-preview-ip"] = ip;
    }
    const upstream = await fetch(api + "/api/v1/guests/generate", {
      method: "POST",
      cache: "no-store",
      headers,
      signal: AbortSignal.timeout(145000),
      body: JSON.stringify({
        address,
        listing_authorized: listing,
        turnstile_token: body.turnstile_token,
      }),
    });
    const payload = await upstream.json().catch(() => null);
    if (!upstream.ok)
      return respond(
        {
          listingPaused:
            listing &&
            [
              "listing_import_disabled",
              "listing_import_paused",
              "listing_import_busy",
            ].includes(payload?.detail?.code),
          error:
            payload?.detail?.message ||
            "We couldn’t build this preview. Check your address and try again.",
        },
        upstream.status,
      );
    const data: Result = payload?.data;
    if (
      !data?.location?.formatted_address ||
      !Array.isArray(data.picks) ||
      (listing && !data.listing)
    )
      throw Error();
    if (listing && body.format === "guide") return respond({ data });
    const preview = project(data);
    const key = randomUUID();
    // Only the public-facing preview goes into the temporary, scan-only copy.
    // No input address, account, access codes, private notes or claim tokens.
    const phone = { ...preview.phone, house_notes: [] };
    try {
      await cache.set(
        key,
        { phone, expires: Date.now() + ttl * 1000 },
        { ttl, name: "Guest phone preview" },
      );
      if (await cache.get(key)) return respond({ ...preview, key });
    } catch {
      /* The inline phone and TV still work without a share link. */
    }
    return respond({ ...preview, key: null });
  } catch {
    return respond(
      {
        error:
          "We couldn’t load your preview. Try again or use your street address and city.",
      },
      503,
    );
  }
}

export async function GET(request: Request) {
  if (new URL(request.url).searchParams.get("check") === "listing") {
    if (process.env.VERCEL && !process.env.GUEST_PREVIEW_PROXY_KEY)
      return respond({ available: false });
    try {
      const status = await fetch(api + "/api/v1/guests/listing-availability", {
        cache: "no-store",
        signal: AbortSignal.timeout(5500),
      });
      if (status.ok)
        return respond({
          available: (await status.json()).data?.available === true,
        });
    } catch {
      // A failed status check must not prevent address-based previews.
    }
    return respond({ available: false });
  }
  const session = await findSession(request);
  if (!session) return respond({ error: "Preview expired" }, 404);
  if (new URL(request.url).searchParams.has("state")) {
    const change = await cache.get("view-" + session.key).catch(() => null);
    return respond({ change });
  }
  return respond(session.phone ?? { sample: true });
}

async function findSession(request: Request) {
  const key = request.headers.get("x-preview-key") || "";
  if (!/^[a-f0-9-]{36}$/.test(key)) return null;
  const item = (await cache.get(key).catch(() => null)) as {
    phone?: RoomPreview["phone"];
    sample?: boolean;
    expires: number;
  } | null;
  if (!item || !(item.expires > Date.now())) return null;
  return { ...item, key };
}

// A QR grants temporary control of one marketing preview only. Never send
// commands to the live TV APIs or change saved guide content.
export async function PATCH(request: Request) {
  if (
    request.headers.get("origin") !== new URL(request.url).origin ||
    !request.headers.get("content-type")?.startsWith("application/json") ||
    Number(request.headers.get("content-length")) > 128
  )
    return respond({}, 403);
  const session = await findSession(request);
  if (!session) return respond({}, 404);
  const body = await request.json().catch(() => null);
  if (!allowedView(body?.view, session.phone?.picks.length ?? 3))
    return respond({}, 400);
  const change = { view: body.view, id: randomUUID() };
  try {
    await cache.set("view-" + session.key, change, {
      ttl: Math.max(1, Math.ceil((session.expires - Date.now()) / 1000)),
      name: "Preview controls",
    });
    return respond(change);
  } catch {
    return respond({}, 503);
  }
}
