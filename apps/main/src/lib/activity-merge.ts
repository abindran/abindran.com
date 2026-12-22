import type {
  DayCounts,
  HtbSnapshot,
  LeetcodeSnapshot,
} from "./activity-snapshot.ts";
import { addDays, eligibleCounts, eligibleDays } from "./activity-window.ts";

/**
 * Activity view keys in switcher order.
 */
export const ACTIVITY_VIEWS = ["all", "leetcode", "blog", "htb"] as const;

/**
 * One activity view key.
 */
export type ActivityView = (typeof ACTIVITY_VIEWS)[number];

/**
 * Source labels shown in breakdowns and the view switcher.
 */
export const SOURCE_LABELS = {
  leetcode: "LeetCode",
  blog: "Blog",
  htb: "Hack The Box",
} as const;

/**
 * Everything the merge needs: snapshot sources, Blog days, and window end.
 */
export interface ActivitySources {
  readonly windowEnd: string;
  readonly leetcode: LeetcodeSnapshot;
  readonly htb: HtbSnapshot;
  readonly blog: DayCounts;
}

/**
 * Per-source and cumulative counts for one day.
 */
export interface DayBreakdown {
  readonly leetcode: number;
  readonly blog: number;
  readonly htb: number;
  readonly total: number;
}

/**
 * One labeled source count in a day breakdown.
 */
export interface BreakdownEntry {
  readonly label: string;
  readonly count: number;
}

/**
 * Streak and active-day metrics for one view.
 */
export interface ViewMetrics {
  readonly streak: number;
  readonly activeDays: number;
}

/**
 * Source availability flags the breakdown rules read.
 */
export interface SourceAvailability {
  readonly leetcode: boolean;
  readonly htb: boolean;
}

/**
 * Merges the three sources for one day. Unavailable sources contribute zero.
 *
 * @param sources - Snapshot sources and Blog days.
 * @param day - The `YYYY-MM-DD` day.
 * @returns Per-source counts and their sum.
 */
export function mergeDay(sources: ActivitySources, day: string): DayBreakdown {
  const leetcode = sources.leetcode.available
    ? (sources.leetcode.days[day] ?? 0)
    : 0;
  const blog = sources.blog[day] ?? 0;
  const htb = sources.htb.available ? (sources.htb.days[day] ?? 0) : 0;
  return { leetcode, blog, htb, total: leetcode + blog + htb };
}

/**
 * Positive per-day counts for a view over activity-eligible days.
 *
 * @param sources - Snapshot sources and Blog days.
 * @param view - The selected view.
 * @returns Map of eligible day to positive count.
 */
export function viewCounts(
  sources: ActivitySources,
  view: ActivityView,
): Record<string, number> {
  const result: Record<string, number> = {};
  for (const day of eligibleDays(sources.windowEnd)) {
    const merged = mergeDay(sources, day);
    const n = view === "all" ? merged.total : merged[view];
    if (n > 0) {
      result[day] = n;
    }
  }
  return result;
}

/**
 * All-view breakdown entries for one day.
 *
 * @param breakdown - Merged counts for the day.
 * @param availability - Which external sources are available.
 * @returns LeetCode when available or positive, Blog always, Hack The Box
 * when available or positive.
 */
export function breakdownEntries(
  breakdown: DayBreakdown,
  availability: SourceAvailability,
): BreakdownEntry[] {
  const entries: BreakdownEntry[] = [];
  if (availability.leetcode || breakdown.leetcode > 0) {
    entries.push({ label: SOURCE_LABELS.leetcode, count: breakdown.leetcode });
  }
  entries.push({ label: SOURCE_LABELS.blog, count: breakdown.blog });
  if (availability.htb || breakdown.htb > 0) {
    entries.push({ label: SOURCE_LABELS.htb, count: breakdown.htb });
  }
  return entries;
}

/**
 * Accessible detail text for one day in a view.
 *
 * @param day - The `YYYY-MM-DD` day.
 * @param view - The selected view.
 * @param breakdown - Merged counts for the day.
 * @param availability - Which external sources are available.
 * @returns Date plus the counts relevant to the view.
 */
export function dayDetail(
  day: string,
  view: ActivityView,
  breakdown: DayBreakdown,
  availability: SourceAvailability,
): string {
  if (view === "all") {
    const parts = breakdownEntries(breakdown, availability).map(
      (entry) => `${entry.label} ${String(entry.count)}`,
    );
    return `${day}: ${String(breakdown.total)} total (${parts.join(", ")})`;
  }
  return `${day}: ${SOURCE_LABELS[view]} ${String(breakdown[view])}`;
}

/**
 * Length of the consecutive active-day run ending on the window end.
 *
 * @param counts - Day counts for one view.
 * @param windowEnd - The `YYYY-MM-DD` window end.
 * @returns Zero when the window end is inactive.
 */
export function computedStreak(
  counts: Readonly<Record<string, number>>,
  windowEnd: string,
): number {
  const eligible = eligibleCounts(counts, windowEnd);
  let streak = 0;
  let day = windowEnd;
  while ((eligible[day] ?? 0) >= 1) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
}

/**
 * Number of active days inside the activity-eligible window.
 *
 * @param counts - Day counts for one view.
 * @param windowEnd - The `YYYY-MM-DD` window end.
 * @returns Count of eligible days with a count of at least one.
 */
export function windowActiveDays(
  counts: Readonly<Record<string, number>>,
  windowEnd: string,
): number {
  return Object.keys(eligibleCounts(counts, windowEnd)).length;
}

/**
 * Streak and active-day metrics for a view.
 *
 * @param sources - Snapshot sources and Blog days.
 * @param view - The selected view.
 * @returns Upstream LeetCode metrics on the LeetCode view when available;
 * computed metrics otherwise.
 */
export function viewMetrics(
  sources: ActivitySources,
  view: ActivityView,
): ViewMetrics {
  const { windowEnd } = sources;
  if (view === "leetcode") {
    return sources.leetcode.available
      ? {
          streak: sources.leetcode.streak,
          activeDays: sources.leetcode.totalActiveDays,
        }
      : {
          streak: 0,
          activeDays: windowActiveDays(sources.leetcode.days, windowEnd),
        };
  }
  if (view === "htb" && !sources.htb.available) {
    return { streak: 0, activeDays: 0 };
  }
  const counts = viewCounts(sources, view);
  return {
    streak: computedStreak(counts, windowEnd),
    activeDays: windowActiveDays(counts, windowEnd),
  };
}
