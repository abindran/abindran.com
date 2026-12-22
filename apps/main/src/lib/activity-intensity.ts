/**
 * Heatmap intensity level `0` through `4`.
 */
export type IntensityLevel = 0 | 1 | 2 | 3 | 4;

/**
 * Maps a day count to its heatmap intensity level.
 *
 * @param count - Non-negative day count.
 * @returns `0` for 0, `1` for 1, `2` for 2–3, `3` for 4–6, `4` for 7+.
 */
export function intensityLevel(count: number): IntensityLevel {
  if (count >= 7) {
    return 4;
  }
  if (count >= 4) {
    return 3;
  }
  if (count >= 2) {
    return 2;
  }
  if (count >= 1) {
    return 1;
  }
  return 0;
}
