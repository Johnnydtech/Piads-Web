export const LISTING_IMPORT = process.env.NEXT_PUBLIC_GUEST_LISTING_IMPORT_ENABLED === "true";

export function looksLikeListing(value: string) {
  return /:\/\/|^(www\.|airbnb\.)/i.test(value.trim());
}

// Match the guest importer's supported public listing URLs. Drop sharing tokens
// before passing a link between pages or submitting it to the generator.
export function guideSource(input: string) {
  const value = input.trim();
  if (!looksLikeListing(value)) {
    if (value.length < 3 || value.length > 200 || /^(?:\d{1,3}\.){3}\d{1,3}$/.test(value) || (/^[a-f0-9:]+$/i.test(value) && value.includes(":"))) throw new Error("Enter your rental’s street address and city.");
    return value;
  }
  if (!LISTING_IMPORT) throw new Error("Airbnb import is unavailable here. Enter your rental’s street address and city instead.");
  const match = value.match(/^(?:https:\/\/)?(?:www\.)?airbnb\.(?:com|ca|co\.uk|fr|mx)\/rooms\/(\d{5,24})\/?(?:[?#].*)?$/i);
  if (!match) throw new Error("Paste the full Airbnb link with /rooms/ and the listing number, or enter your rental address.");
  return "https://www.airbnb.com/rooms/" + match[1];
}

const key = "piads:guide-source";

export function rememberGuideSource(value: string) {
  sessionStorage.setItem(key, value);
}

export function takeGuideSource() {
  try {
    const source = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    return source;
  } catch {
    return null;
  }
}
