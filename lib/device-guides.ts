export const deviceGuides = [
  { id: "fire-tv", name: "Fire TV" },
  { id: "apple-tv", name: "Apple TV" },
  { id: "android-tv", name: "Android TV" },
  { id: "chromecast", name: "Google TV" },
  { id: "raspberry-pi", name: "Raspberry Pi" },
  { id: "browser", name: "Web browser" },
] as const;

export type PlayerDevice = (typeof deviceGuides)[number]["id"];

export function guidePath(device: PlayerDevice) {
  return `/knowledge-base/${device}-setup`;
}
