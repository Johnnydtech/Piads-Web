// Only presentation state crosses devices. No player IDs, Wi-Fi secrets or URLs.
export type RemoteView =
  | "home"
  | "guides"
  | "wifi"
  | "nearby"
  | "offer"
  | `place-${number}`;
export function allowedView(
  value: unknown,
  count: number,
): value is RemoteView {
  return (
    typeof value === "string" &&
    (["home", "guides", "wifi", "nearby", "offer"].includes(value) ||
      (/^place-[0-7]$/.test(value) && Number(value.slice(6)) < count))
  );
}
