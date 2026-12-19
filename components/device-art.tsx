import type { PlayerDevice } from "@/lib/device-guides";
import styles from "./device-art.module.css";

// Decorative product art. The adjacent link or heading supplies the device name.
export function DeviceArt({ device, size = "lineup" }: {
  device: PlayerDevice;
  size?: "lineup" | "guide" | "catalog";
}) {
  return <span aria-hidden="true" data-device={device} className={`${styles.art} ${styles[size]}`} />;
}
