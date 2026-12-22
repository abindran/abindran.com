import { describe, expect, test } from "vitest";
import { intensityLevel } from "../../apps/main/src/lib/activity-intensity.ts";

describe("activity intensity", () => {
  test("[REQ-HEAT-002] [REQ-HEAT-009] counts 0,1,2,3,4,6,7 map to levels 0,1,2,2,3,3,4", () => {
    expect([0, 1, 2, 3, 4, 6, 7].map(intensityLevel)).toEqual([
      0, 1, 2, 2, 3, 3, 4,
    ]);
    expect(intensityLevel(5)).toBe(3);
    expect(intensityLevel(40)).toBe(4);
  });
});
