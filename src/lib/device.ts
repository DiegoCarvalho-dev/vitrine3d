/**
 * What the browser tells about the device (both optional: Safari and Firefox
 * hide them). `deviceMemory` is in GB, rounded (0.25 … 8).
 */
export type DeviceHints = {
  cores?: number;
  memoryGb?: number;
};

/**
 * A weak phone (issue #112): few cores or little memory. Then the 3D draws
 * less detail from the start (no trees, no window frames, fewer pixels).
 * A mid-range Android (Galaxy A13: 8 cores, 4 GB) is NOT weak. Unknown hints
 * count as "not weak": the frame-rate check in the 3D still catches it.
 */
export function isLowEndDevice({ cores, memoryGb }: DeviceHints): boolean {
  if (cores !== undefined && cores > 0 && cores <= 2) return true;
  if (memoryGb !== undefined && memoryGb > 0 && memoryGb <= 2) return true;
  return false;
}

/** Reads the hints in the browser (undefined on the server). */
export function readDeviceHints(): DeviceHints {
  if (typeof navigator === "undefined") return {};
  const nav = navigator as Navigator & { deviceMemory?: number };
  return { cores: nav.hardwareConcurrency, memoryGb: nav.deviceMemory };
}

/** The 3D's frame-rate check at the start (#112). */
export const WARMUP_MS = 500; // the first frames compile the 3D: not counted
export const MEASURE_MS = 2_000;
/** Under this many frames per second, the building drops detail. */
export const MIN_FPS = 30;

/**
 * Slow = under MIN_FPS. A fixed number, not relative to the screen: a good
 * phone with a 120 Hz screen at a smooth 55 fps is NOT slow.
 */
export function isSlowFrameRate(frames: number, ms: number): boolean {
  if (ms <= 0) return false;
  return (frames / ms) * 1000 < MIN_FPS;
}
