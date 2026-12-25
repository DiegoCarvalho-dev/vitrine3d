import { describe, expect, it } from "vitest";

import { isLowEndDevice } from "./device";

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
