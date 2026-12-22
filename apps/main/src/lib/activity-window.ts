/**
 * Number of week columns in the activity grid.
 */
export const GRID_COLUMNS = 52;

/**
 * Number of day rows in the activity grid, Sunday through Saturday.
 */
export const GRID_ROWS = 7;

const DAY_MS = 86_400_000;

/**
 * One cell of the 52-week activity grid.
 */
export interface GridCell {
  readonly date: string;
  readonly column: number;
  readonly row: number;
  readonly eligible: boolean;
}

/**
 * Formats an instant as its UTC calendar day.
 *
 * @param instant - Date or epoch milliseconds.
 * @returns The `YYYY-MM-DD` UTC day.
 */
export function utcDay(instant: Date | number): string {
  return new Date(instant).toISOString().slice(0, 10);
}

/**
 * Adds whole UTC days to a calendar day.
 *
 * @param day - The `YYYY-MM-DD` start day.
 * @param amount - Days to add; negative subtracts.
 * @returns The shifted `YYYY-MM-DD` day.
 */
export function addDays(day: string, amount: number): string {
  return utcDay(Date.parse(`${day}T00:00:00.000Z`) + amount * DAY_MS);
}

/**
 * Whole UTC days from one calendar day to another.
 *
 * @param from - Earlier `YYYY-MM-DD` day.
 * @param to - Later `YYYY-MM-DD` day.
 * @returns `to - from` in days.
 */
export function daysBetween(from: string, to: string): number {
  return Math.round(
    (Date.parse(`${to}T00:00:00.000Z`) - Date.parse(`${from}T00:00:00.000Z`)) /
      DAY_MS,
  );
}

/**
 * The UTC Sunday on or before the window end.
 *
 * @param windowEnd - The `YYYY-MM-DD` window end.
 * @returns The newest column's Sunday.
 */
export function endWeekSunday(windowEnd: string): string {
  const weekday = new Date(`${windowEnd}T00:00:00.000Z`).getUTCDay();
  return addDays(windowEnd, -weekday);
}

/**
 * The UTC Sunday that starts the oldest grid column.
 *
 * @param windowEnd - The `YYYY-MM-DD` window end.
 * @returns `endWeekSunday` minus 51 weeks.
 */
export function startWeekSunday(windowEnd: string): string {
  return addDays(endWeekSunday(windowEnd), -(GRID_COLUMNS - 1) * GRID_ROWS);
}

/**
 * Whether a day is activity-eligible for the window.
 *
 * @param day - The `YYYY-MM-DD` day.
 * @param windowEnd - The `YYYY-MM-DD` window end.
 * @returns `startWeekSunday <= day <= windowEnd`.
 */
export function isEligibleDay(day: string, windowEnd: string): boolean {
  return day >= startWeekSunday(windowEnd) && day <= windowEnd;
}

/**
 * Every grid cell, oldest column first, Sunday first within a column.
 *
 * @param windowEnd - The `YYYY-MM-DD` window end.
 * @returns Exactly 364 cells.
 */
export function gridCells(windowEnd: string): GridCell[] {
  const start = startWeekSunday(windowEnd);
  const cells: GridCell[] = [];
  for (let column = 0; column < GRID_COLUMNS; column += 1) {
    for (let row = 0; row < GRID_ROWS; row += 1) {
      const date = addDays(start, column * GRID_ROWS + row);
      cells.push({ date, column, row, eligible: date <= windowEnd });
    }
  }
  return cells;
}

/**
 * Activity-eligible days in grid order.
 *
 * @param windowEnd - The `YYYY-MM-DD` window end.
 * @returns Days from `startWeekSunday` through `windowEnd`.
 */
export function eligibleDays(windowEnd: string): string[] {
  return gridCells(windowEnd)
    .filter((cell) => cell.eligible)
    .map((cell) => cell.date);
}

/**
 * Keeps only positive counts on activity-eligible days.
 *
 * @param counts - Day map to filter.
 * @param windowEnd - The `YYYY-MM-DD` window end.
 * @returns A new map with eligible positive days only.
 */
export function eligibleCounts(
  counts: Readonly<Record<string, number>>,
  windowEnd: string,
): Record<string, number> {
  const start = startWeekSunday(windowEnd);
  const result: Record<string, number> = {};
  for (const day of Object.keys(counts).sort()) {
    const n = counts[day] ?? 0;
    if (day >= start && day <= windowEnd && n > 0) {
      result[day] = n;
    }
  }
  return result;
}
