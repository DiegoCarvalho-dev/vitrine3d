import { describe, expect, it } from "vitest";

import { isLowEndDevice, isSlowFrameRate } from "./device";

describe("isLowEndDevice", () => {
  it("phone with 2 cores or 2 GB is weak", () => {
    expect(isLowEndDevice({ cores: 2, memoryGb: 4 })).toBe(true);
    expect(isLowEndDevice({ cores: 8, memoryGb: 2 })).toBe(true);
    expect(isLowEndDevice({ cores: 4, memoryGb: 1 })).toBe(true);
  });

  it("mid-range Android (Galaxy A13: 8 cores, 4 GB) is not weak", () => {
    expect(isLowEndDevice({ cores: 8, memoryGb: 4 })).toBe(false);
    expect(isLowEndDevice({ cores: 4, memoryGb: 4 })).toBe(false);
  });

  it("unknown hints (Safari, Firefox) count as not weak", () => {
    expect(isLowEndDevice({})).toBe(false);
    expect(isLowEndDevice({ cores: 0 })).toBe(false);
    expect(isLowEndDevice({ cores: 8 })).toBe(false);
  });
});

describe("isSlowFrameRate", () => {
  it("under 30 fps is slow", () => {
    expect(isSlowFrameRate(40, 2_000)).toBe(true); // 20 fps
    expect(isSlowFrameRate(59, 2_000)).toBe(true); // 29,5 fps
  });

  it("30 fps or more is not slow, on any screen (60 or 120 Hz)", () => {
    expect(isSlowFrameRate(60, 2_000)).toBe(false); // 30 fps
    expect(isSlowFrameRate(110, 2_000)).toBe(false); // 55 fps on 120 Hz
    expect(isSlowFrameRate(240, 2_000)).toBe(false); // 120 fps
  });

  it("no time measured: not slow", () => {
    expect(isSlowFrameRate(0, 0)).toBe(false);
  });
});
