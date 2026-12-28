"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowDownToLine,
  ArrowRight,
  Monitor,
  FileText,
  Smartphone,
  Play,
  Pause,
  ImagePlus,
} from "lucide-react";
import {
  handoffBusinessKit,
  registerKitSignup,
} from "@/lib/business-kit-handoff";
import { industrySignup } from "@/lib/signup-links";
import type { KitUseCase } from "@/lib/business-kit";
import { SignupLink } from "@/components/signup-link";
import { trackOffer } from "@/lib/use-case-tracking";
import {
  experienceKit,
  safeKitUrl,
  type KitContent,
} from "@/lib/experience-kit";
import { kitSvg, type KitArtwork } from "@/lib/experience-kit-svg";
import type { StarterOffer } from "@/lib/use-case-offers";
import {
  photoData,
  printKit,
  rasterize,
  saveDownload,
  zipFiles,
} from "./kit-export";
import styles from "./starter.module.css";

export function StarterEditor({
  offer,
  industry,
}: {
  offer: StarterOffer;
  industry: string;
}) {
  const kit = experienceKit(industry)!;
  const [content, setContent] = useState<KitContent>(() => ({
    ...kit.content,
    rows: kit.content.rows.map((r) => ({ ...r })),
    notes: [...kit.content.notes],
  }));
  const [theme, setTheme] = useState(0),
    [slide, setSlide] = useState(0),
    [format, setFormat] = useState<KitArtwork["format"]>("tv");
  const [photo, setPhoto] = useState(""),
    [logo, setLogo] = useState(""),
    [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(""),
    [message, setMessage] = useState(""),
    [assetBusy, setAssetBusy] = useState(true);
  const [interactive, setInteractive] = useState(false);
  const started = useRef(false),
    assetRevision = useRef(0);
  useEffect(() => {
    setInteractive(true);
    const controller = new AbortController(),
      revision = assetRevision.current;
    fetch(kit.photo, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error("Photo unavailable");
        return r.blob();
      })
      .then(photoData)
      .then((data) => {
        if (!controller.signal.aborted && assetRevision.current === revision)
          setPhoto(data);
      })
      .catch(() => {
        /* The original color treatment also works without a photo. */
      })
      .finally(() => {
        if (!controller.signal.aborted) setAssetBusy(false);
      });
    return () => controller.abort();
  }, [kit.photo]);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      if (!document.hidden) setSlide((s) => (s + 1) % 3);
    }, 6500);
    return () => clearInterval(timer);
  }, [playing]);
  const url = safeKitUrl(content.url);
  const linkField = useRef<HTMLInputElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  function validateLink() {
    const input = linkField.current;
    if (!input || !input.value.trim() || safeKitUrl(input.value)) return true;
    const panel = input.closest("details");
    if (panel) panel.open = true;
    input.focus({ preventScroll: true });
    input.scrollIntoView({ block: "center" });
    return false;
  }
  const qr = useMemo(
    () =>
      url
        ? `data:image/svg+xml;base64,${btoa(renderToStaticMarkup(<QRCodeSVG xmlns="http://www.w3.org/2000/svg" value={url} size={300} marginSize={2} level="M" />))}`
        : "",
    [url],
  );
  const art = useMemo(
    () => ({
      content,
      color: kit.colors[theme],
      photo,
      logo,
      qr,
      listLabel: kit.slides[0].toUpperCase(),
    }),
    [content, kit.colors, kit.slides, theme, photo, logo, qr],
  );
  // Ref keeps header/footer signup links on the latest edited artwork.
  const latest = useRef({ art, assetBusy });
  latest.current = { art, assetBusy };
  const transferring = useRef(false);
  useEffect(
    () =>
      registerKitSignup(industry, (signupUrl) => {
        if (transferring.current || !validateLink()) return;
        transferring.current = true;
        setBusy("signup");
        setPlaying(false);
        setMessage("Preparing your three designs for your first screen…");
        void handoffBusinessKit(signupUrl, async () => {
          // A header click can arrive before the default photo or a selected logo finishes.
          const deadline = Date.now() + 20000;
          while (latest.current.assetBusy && Date.now() < deadline)
            await new Promise((resolve) => setTimeout(resolve, 100));
          if (latest.current.assetBusy)
            throw new Error(
              "Your photo is still loading. Please try again in a moment.",
            );
          const artwork = latest.current.art;
          const designs = [];
          for (let n = 0; n < 3; n++)
            designs.push({
              name: kit.slides[n],
              image: await rasterize(
                kitSvg({ ...artwork, slide: n, format: "tv" }),
                1920,
                1080,
              ),
            });
          const useCase = industrySignup(industry)!.useCase as KitUseCase;
          return {
            version: 1,
            source: {
              version: 1,
              kind: useCase,
              content: artwork.content,
              theme: kit.colors.indexOf(artwork.color),
              photo: artwork.photo,
              logo: artwork.logo,
            },
            id: crypto.randomUUID(),
            createdAt: Date.now(),
            useCase,
            business: artwork.content.business.trim() || kit.content.business,
            sampleName:
              !artwork.content.business.trim() ||
              artwork.content.business.trim() === kit.content.business,
            designs,
          };
        })
          .then(() => {
            trackOffer("use_case_kit_transferred", industry, {
              design_count: 3,
            });
            setMessage(
              "Your kit is saved in the signup tab. Finish setup there to add it to your first screen.",
            );
          })
          .catch((error) => {
            trackOffer("use_case_offer_error", industry, {
              stage: "kit_transfer",
            });
            setMessage(
              error instanceof Error
                ? error.message
                : "Please try again. Your edits are still here.",
            );
            requestAnimationFrame(() =>
              status.current?.scrollIntoView({ block: "center" }),
            );
          })
          .finally(() => {
            transferring.current = false;
            setBusy("");
          });
      }),
    [industry, kit],
  );
  const previews = useMemo(
    () =>
      [0, 1, 2].map(
        (n) =>
          `data:image/svg+xml;charset=utf-8,${encodeURIComponent(kitSvg({ ...art, slide: n, format }))}`,
      ),
    [art, format],
  );
  function edit() {
    setMessage("");
    setPlaying(false);
    if (!started.current) {
      trackOffer("use_case_offer_started", industry);
      started.current = true;
    }
  }
  function update<K extends keyof KitContent>(key: K, value: KitContent[K]) {
    edit();
    setContent((c) => ({ ...c, [key]: value }));
  }
  async function upload(file: File | undefined, kind: "photo" | "logo") {
    if (!file) return;
    edit();
    const revision = ++assetRevision.current;
    setAssetBusy(true);
    try {
      const data = await photoData(file);
      if (revision === assetRevision.current)
        (kind === "photo" ? setPhoto : setLogo)(data);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Try another image.");
      requestAnimationFrame(() =>
        status.current?.scrollIntoView({ block: "center" }),
      );
    } finally {
      if (revision === assetRevision.current) setAssetBusy(false);
    }
  }
  async function download(kind: "tv" | "print" | "social") {
    if (busy || assetBusy || !validateLink()) return;
    setBusy(kind);
    setMessage("");
    setPlaying(false);
    try {
      if (kind === "print")
        saveDownload(await printKit(art), `piads-${offer.id}-print-kit.pdf`);
      else {
        const width = kind === "tv" ? 1920 : 1080,
          height = kind === "tv" ? 1080 : 1350;
        const files = [];
        for (let n = 0; n < 3; n++) {
          const blob = await rasterize(
            kitSvg({ ...art, slide: n, format: kind }),
            width,
            height,
          );
          files.push({
            name: `${n + 1}-${kit.slides[n].toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`,
            bytes: new Uint8Array(await blob.arrayBuffer()),
          });
        }
        saveDownload(zipFiles(files), `piads-${offer.id}-${kind}.zip`);
      }
      trackOffer("use_case_offer_download", industry, {
        format: kind === "print" ? "pdf" : `${kind}_png_zip`,
        design_count: 3,
      });
      setMessage(
        kind === "print"
          ? "Your three-page PDF is ready. Print on US Letter or choose “Fit” for A4."
          : "Your three matching images are ready in one ZIP. Open it in Files or Downloads to use the PNGs.",
      );
    } catch {
      setMessage(
        "We couldn’t create that download. Your edits are still here—please try again.",
      );
      trackOffer("use_case_offer_error", industry, { stage: "kit_export" });
    } finally {
      setBusy("");
    }
  }
  const field = (
    label: string,
    key:
      | "business"
      | "location"
      | "heading"
      | "footer"
      | "featureTitle"
      | "featureBody"
      | "featureDetail"
      | "welcomeTitle"
      | "qrLabel",
    max: number,
    multiline = false,
  ) => (
    <label>
      {label}
      {multiline ? (
        <textarea
          className="ph-no-capture"
          maxLength={max}
          rows={3}
          value={content[key]}
          onChange={(e) => update(key, e.target.value)}
        />
      ) : (
        <input
          className="ph-no-capture"
          maxLength={max}
          value={content[key]}
          onChange={(e) => update(key, e.target.value)}
        />
      )}
    </label>
  );
  return (
    <section
      id="free-starter"
      className={styles.section}
      aria-labelledby="starter-heading"
    >
      <div className={styles.intro}>
        <h2 id="starter-heading">{kit.title}</h2>
        <p>
          Replace the examples with your details. Preview each design, then
          download the set for free or add it to your first PiAds screen.
        </p>
      </div>
      <div className={styles.workspace}>
        <div id="kit-preview" className={styles.stage}>
          <div className={styles.toolbar}>
            <div className={styles.formats} aria-label="Preview format">
              {(
                [
                  ["tv", "TV", Monitor],
                  ["print", "Print", FileText],
                  ["social", "Social", Smartphone],
                ] as const
              ).map(([value, label, Icon]) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={format === value}
                  onClick={() => {
                    setFormat(value);
                    setPlaying(false);
                  }}
                >
                  <Icon size={15} />
                  {label}
                </button>
              ))}
            </div>
            <button
              className={styles.play}
              type="button"
              onClick={() => setPlaying(!playing)}
              aria-label={playing ? "Pause preview" : "Play preview"}
            >
              {playing ? <Pause size={15} /> : <Play size={15} />}
              <span>{playing ? "Pause" : "Play the kit"}</span>
            </button>
          </div>
          <div
            className={`${styles.canvas} ${format !== "tv" ? styles.portrait : ""}`}
          >
            {/* The preview and downloads share the exact same artwork renderer. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="ph-no-capture"
              src={previews[slide]}
              alt={`${kit.slides[slide]} — live ${format} preview`}
              width={format === "tv" ? 1920 : 1200}
              height={format === "tv" ? 1080 : format === "print" ? 1553 : 1500}
            />
          </div>
          <div className={styles.slideTabs} aria-label="Kit designs">
            {kit.slides.map((name, n) => (
              <button
                key={name}
                type="button"
                aria-pressed={slide === n}
                onClick={() => {
                  setSlide(n);
                  setPlaying(false);
                }}
              >
                <span>0{n + 1}</span>
                {name}
              </button>
            ))}
          </div>
          <a className={styles.mobileLink} href="#kit-downloads">
            Skip to downloads
          </a>
        </div>
        <div className={styles.editor}>
          <div className={styles.editorHeading}>
            <h3>Edit your designs</h3>
            <p>
              Start with your business name, then open each design to change its
              text.
            </p>
          </div>
          <fieldset
            aria-label="Design details"
            disabled={!interactive}
            className={styles.fields}
          >
            <details open>
              <summary>
                01 <span>Your brand</span>
              </summary>
              <div className={styles.detailBody}>
                {field("Business name", "business", 48)}
                {field("Location or short tagline", "location", 65)}
                <fieldset>
                  <legend>Choose a look</legend>
                  <div className={styles.themes}>
                    {kit.themes.map((name, n) => (
                      <button
                        type="button"
                        key={name}
                        aria-pressed={theme === n}
                        onClick={() => {
                          edit();
                          setTheme(n);
                        }}
                      >
                        <i style={{ background: kit.colors[n] }} />
                        {name}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div className={styles.uploads}>
                  <label>
                    <ImagePlus size={16} /> Your photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      aria-label="Upload your photo"
                      onChange={(e) => upload(e.target.files?.[0], "photo")}
                      disabled={assetBusy}
                    />
                  </label>
                  <label>
                    <ImagePlus size={16} /> Your logo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      aria-label="Upload your logo"
                      onChange={(e) => upload(e.target.files?.[0], "logo")}
                      disabled={assetBusy}
                    />
                  </label>
                </div>
                {logo && (
                  <button
                    type="button"
                    className={styles.textButton}
                    onClick={() => {
                      edit();
                      setLogo("");
                    }}
                  >
                    Remove logo
                  </button>
                )}
                <p className={styles.note}>
                  JPG, PNG or WebP · up to 8 MB. Your files stay in this browser
                  until you choose to set up your screen.
                </p>
              </div>
              <a href="#kit-preview" className={styles.mobileLink}>
                Check preview
              </a>
            </details>
            <details
              onToggle={(event) => {
                if (event.currentTarget.open) {
                  setSlide(0);
                  setPlaying(false);
                }
              }}
            >
              <summary>
                02 <span>{kit.slides[0]}</span>
              </summary>
              <div className={styles.detailBody}>
                {field("Title", "heading", 65, true)}
                {content.rows.map((row, n) => (
                  <fieldset className={styles.row} key={n}>
                    <legend>Item {n + 1}</legend>
                    {(["title", "detail", "note"] as const).map((key, k) => (
                      <label key={key}>
                        {kit.rowLabels[k]}
                        <input
                          className="ph-no-capture"
                          maxLength={
                            key === "note" ? 75 : key === "detail" ? 24 : 40
                          }
                          value={row[key]}
                          onChange={(e) =>
                            update(
                              "rows",
                              content.rows.map((r, j) =>
                                j === n ? { ...r, [key]: e.target.value } : r,
                              ),
                            )
                          }
                        />
                      </label>
                    ))}
                  </fieldset>
                ))}
                {field("Small print or helpful note", "footer", 110, true)}
              </div>
              <a href="#kit-preview" className={styles.mobileLink}>
                Check preview
              </a>
            </details>
            <details
              onToggle={(event) => {
                if (event.currentTarget.open) {
                  setSlide(1);
                  setPlaying(false);
                }
              }}
            >
              <summary>
                03 <span>{kit.slides[1]}</span>
              </summary>
              <div className={styles.detailBody}>
                {field("Feature headline", "featureTitle", 65, true)}
                {field("Feature story", "featureBody", 175, true)}
                {field("Offer or callout", "featureDetail", 65)}
              </div>
              <a href="#kit-preview" className={styles.mobileLink}>
                Check preview
              </a>
            </details>
            <details
              onToggle={(event) => {
                if (event.currentTarget.open) {
                  setSlide(2);
                  setPlaying(false);
                }
              }}
            >
              <summary>
                04 <span>{kit.slides[2]} & QR</span>
              </summary>
              <div className={styles.detailBody}>
                {field("Welcome title", "welcomeTitle", 65)}
                {content.notes.map((note, n) => (
                  <label key={n}>
                    Helpful note {n + 1}
                    <textarea
                      rows={2}
                      className="ph-no-capture"
                      maxLength={110}
                      value={note}
                      onChange={(e) =>
                        update(
                          "notes",
                          content.notes.map((v, j) =>
                            j === n ? e.target.value : v,
                          ),
                        )
                      }
                    />
                  </label>
                ))}
                {field("Call to action", "qrLabel", 42)}
                <label>
                  Your public link (optional)
                  <input
                    type="url"
                    ref={linkField}
                    aria-describedby="kit-link-help"
                    className="ph-no-capture"
                    placeholder="https://your-business.com/book"
                    maxLength={500}
                    value={content.url}
                    onChange={(e) => update("url", e.target.value)}
                    aria-invalid={!!content.url.trim() && !url}
                  />
                </label>
                {content.url.trim() && !url ? (
                  <p id="kit-link-help" role="alert" className={styles.error}>
                    Use a shorter, complete link like https://example.com/book
                    or clear the field to continue without a QR code.
                  </p>
                ) : (
                  <p id="kit-link-help" className={styles.note}>
                    Add your booking, ordering or website link for a working QR
                    code. Without a link, your sign invites visitors to ask your
                    team.
                  </p>
                )}
              </div>
              <a href="#kit-preview" className={styles.mobileLink}>
                Check preview
              </a>
            </details>
          </fieldset>
          <p className={styles.note}>
            Check your prices, hours, details and QR destination before printing
            or playing.{" "}
            {industry === "medical-dental-offices"
              ? "Use general visitor information only, never patient details. "
              : ""}
            Keep this tab open until your kit is saved in PiAds, or download it
            to keep a copy.
          </p>
        </div>
        <div id="kit-downloads" className={styles.downloads}>
          <div>
            <h3>Download your kit</h3>
            <p>Each file includes all three designs. No account required.</p>
          </div>
          <div className={styles.downloadButtons}>
            {(
              [
                ["tv", "TV images", "3 PNGs · 1920 × 1080"],
                ["print", "Print-ready PDF", "3 pages · US Letter"],
                ["social", "Social images", "3 PNGs · 1080 × 1350"],
              ] as const
            ).map(([value, label, detail]) => (
              <button
                key={value}
                type="button"
                disabled={!!busy || assetBusy}
                onClick={() => download(value)}
              >
                <ArrowDownToLine size={18} />
                <span>
                  <strong>{busy === value ? "Preparing…" : label}</strong>
                  <small>{detail}</small>
                </span>
              </button>
            ))}
          </div>
          <p
            ref={status}
            role="status"
            aria-live="polite"
            className={styles.status}
          >
            {message}
          </p>
        </div>
      </div>
      <div className={styles.next}>
        <div>
          <h3>Play the designs on your TV</h3>
          <p>
            Finish signup in the new tab on this device within 24 hours. PiAds
            adds all three designs to your first playlist. Choose “Edit kit” on
            the Screens page anytime to update your designs.
          </p>
        </div>
        <div>
          <SignupLink href="https://app.piads.co/sign-up?role=venue_owner">
            {busy === "signup" ? "Preparing your kit…" : "Set up my screen"}{" "}
            <ArrowRight size={17} />
          </SignupLink>
          <p className={styles.note}>
            Eligible venue screens are free with ads or $10 per month ad-free.{" "}
            <a href="/pricing">See screen plans and conditions</a>.
          </p>
        </div>
      </div>
    </section>
  );
}
