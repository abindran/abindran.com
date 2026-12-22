import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { buildActivityModel } from "../../apps/main/src/lib/activity-model.ts";
import {
  GRID_COLUMNS,
  GRID_ROWS,
  eligibleDays,
  endWeekSunday,
  gridCells,
  isEligibleDay,
  startWeekSunday,
} from "../../apps/main/src/lib/activity-window.ts";
import { ROOT } from "../helpers.ts";

const FILLED = join(ROOT, "tests/fixtures/main-activity");
const PADDING = [
  "2026-12-22",
  "2026-12-23",
  "2026-12-24",
  "2026-12-25",
  "2026-12-26",
];

describe("activity grid", () => {
  test("[REQ-HEAT-002] windowEnd 2026-12-21 yields 52 Sunday-start columns from 2025-12-28", () => {
    expect(endWeekSunday("2026-12-21")).toBe("2026-12-20");
    expect(startWeekSunday("2026-12-21")).toBe("2025-12-28");
    const cells = gridCells("2026-12-21");
    expect(GRID_COLUMNS).toBe(52);
    expect(GRID_ROWS).toBe(7);
    expect(cells).toHaveLength(364);
    expect(new Set(cells.map((cell) => cell.column)).size).toBe(52);
    for (const cell of cells) {
      expect(new Date(`${cell.date}T00:00:00Z`).getUTCDay()).toBe(cell.row);
    }
    expect(cells[0]).toEqual({
      date: "2025-12-28",
      column: 0,
      row: 0,
      eligible: true,
    });
    expect(cells.at(-1)).toEqual({
      date: "2026-12-26",
      column: 51,
      row: 6,
      eligible: false,
    });
    const eligible = eligibleDays("2026-12-21");
    expect(eligible[0]).toBe("2025-12-28");
    expect(eligible.at(-1)).toBe("2026-12-21");
    expect(eligible).toHaveLength(364 - PADDING.length);
    expect(isEligibleDay("2025-12-27", "2026-12-21")).toBe(false);
    expect(isEligibleDay("2025-12-28", "2026-12-21")).toBe(true);
    expect(isEligibleDay("2026-12-22", "2026-12-21")).toBe(false);
  });

  test("[REQ-HEAT-002] a Saturday windowEnd has no padding and a Sunday windowEnd starts the last column", () => {
    expect(gridCells("2026-12-26").every((cell) => cell.eligible)).toBe(true);
    expect(startWeekSunday("2026-12-26")).toBe("2025-12-28");
    const sunday = gridCells("2026-12-27");
    expect(sunday.filter((cell) => !cell.eligible)).toHaveLength(6);
    expect(sunday[0]?.date).toBe("2026-01-04");
  });

  test("[REQ-HEAT-002] padding days after windowEnd are level 0 and not focusable in the rendered model", () => {
    const model = buildActivityModel({
      snapshotPath: join(FILLED, "activity-snapshot.json"),
      configPath: join(FILLED, "activity-config.json"),
      blogRoot: join(FILLED, "blog-content"),
    });
    const padding = model.cells.filter((cell) => !cell.eligible);
    expect(padding.map((cell) => cell.date)).toEqual(PADDING);
    for (const cell of padding) {
      expect(cell.level).toBe(0);
      expect(cell.focusable).toBe(false);
      expect(cell.detail).toBe("");
    }
    expect(
      model.cells
        .filter((cell) => cell.eligible)
        .every((cell) => cell.focusable),
    ).toBe(true);
    expect(model.payload.eligible).toBe(359);
    expect(model.payload.start).toBe("2025-12-28");
  });
});
