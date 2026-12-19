// The marketing preview never sends commands to real players or opens apps.
export const services = {
  netflix: "Netflix",
  youtube: "YouTube",
  prime: "Prime Video",
  disney: "Disney+",
  hulu: "Hulu",
  spotify: "Spotify",
} as const;

export type Service = keyof typeof services;
const pages = ["home", "remote", "guides", "wifi", "nearby", "offer"] as const;
export type RemoteView = (typeof pages)[number] | Service | `place-${number}`;

export function isService(value: string): value is Service {
  return Object.hasOwn(services, value);
}

export function allowedView(
  value: unknown,
  count: number,
): value is RemoteView {
  return (
    typeof value === "string" &&
    (pages.some((page) => page === value) ||
      isService(value) ||
      (/^place-[0-7]$/.test(value) && Number(value.slice(6)) < count))
  );
}
