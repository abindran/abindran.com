import { blogActivity } from "./activity-blog.ts";
import { loadActivityConfig, type ActivityConfig } from "./activity-config.ts";
import { intensityLevel, type IntensityLevel } from "./activity-intensity.ts";
import {
  ACTIVITY_VIEWS,
  SOURCE_LABELS,
  dayDetail,
  mergeDay,
  viewCounts,
  viewMetrics,
  type ActivitySources,
  type ActivityView,
  type SourceAvailability,
  type ViewMetrics,
} from "./activity-merge.ts";
import {
  loadActivitySnapshot,
  type ActivitySnapshot,
  type DayCounts,
} from "./activity-snapshot.ts";
import {
  daysBetween,
  eligibleCounts,
  gridCells,
  startWeekSunday,
} from "./activity-window.ts";

/**
 * One switcher option.
 */
export interface ViewOption {
  readonly view: ActivityView;
  readonly label: string;
  readonly accessibleName: string;
}

/**
 * Switcher options in Spec order. All is the default.
 */
export const VIEW_OPTIONS: readonly ViewOption[] = [
  { view: "all", label: "All", accessibleName: "All (Cumulative)" },
  {
    view: "leetcode",
    label: SOURCE_LABELS.leetcode,
    accessibleName: SOURCE_LABELS.leetcode,
  },
  {
    view: "blog",
    label: SOURCE_LABELS.blog,
    accessibleName: SOURCE_LABELS.blog,
  },
  { view: "htb", label: SOURCE_LABELS.htb, accessibleName: SOURCE_LABELS.htb },
];

/**
 * The view selected before any visitor interaction.
 */
export const DEFAULT_VIEW: ActivityView = "all";

/**
 * One rendered grid cell for the default view.
 */
export interface ModelCell {
  readonly date: string;
  readonly column: number;
  readonly row: number;
  readonly eligible: boolean;
  readonly focusable: boolean;
  readonly level: IntensityLevel;
  readonly detail: string;
}

/**
 * Per-view metrics, counts, and unavailable or empty note.
 */
export interface ViewModel {
  readonly counts: Readonly<Record<string, number>>;
  readonly metrics: ViewMetrics;
  readonly note: string;
}

/**
 * Compact client payload: day offsets from `start` mapped to counts.
 */
export interface ActivityPayload {
  readonly start: string;
  readonly eligible: number;
  readonly available: SourceAvailability;
  readonly days: {
    readonly leetcode: Readonly<Record<string, number>>;
    readonly blog: Readonly<Record<string, number>>;
    readonly htb: Readonly<Record<string, number>>;
  };
  readonly views: Readonly<
    Record<
      ActivityView,
      { readonly metrics: ViewMetrics; readonly note: string }
    >
  >;
}

/**
 * Everything the Activity section renders and embeds.
 */
export interface ActivityModel {
  readonly windowEnd: string;
  readonly startWeekSunday: string;
  readonly defaultView: ActivityView;
  readonly options: readonly ViewOption[];
  readonly available: SourceAvailability;
  readonly cells: readonly ModelCell[];
  readonly views: Readonly<Record<ActivityView, ViewModel>>;
  readonly payload: ActivityPayload;
}

/**
 * Optional input overrides for tests and fixture builds.
 */
export interface ActivityModelOptions {
  readonly snapshotPath?: string | undefined;
  readonly configPath?: string | undefined;
  readonly blogRoot?: string | undefined;
}

function viewNote(
  view: ActivityView,
  config: ActivityConfig,
  snapshot: ActivitySnapshot,
  metrics: ViewMetrics,
): string {
  if (view === "leetcode" && !snapshot.leetcode.available) {
    return config.leetcodeConfigured
      ? "LeetCode activity is unavailable right now."
      : "LeetCode activity is unavailable. No LeetCode username is configured.";
  }
  if (view === "htb" && !snapshot.htb.available) {
    return config.htbUserIdConfigured
      ? "Hack The Box activity is unavailable right now."
      : "Hack The Box activity is unavailable. No Hack The Box profile is configured.";
  }
  if (view === "htb" && snapshot.htb.limitedHistory) {
    return "Hack The Box history is limited. Older days show as empty.";
  }
  if (view === "blog" && metrics.activeDays === 0) {
    return "No published Abindran Blog entries in this window.";
  }
  return "";
}

function offsets(
  counts: DayCounts,
  start: string,
  windowEnd: string,
): Record<string, number> {
  const result: Record<string, number> = {};
  for (const [day, n] of Object.entries(eligibleCounts(counts, windowEnd))) {
    result[String(daysBetween(start, day))] = n;
  }
  return result;
}

/**
 * Assembles the Activity model from a snapshot, config, and Blog days.
 *
 * @param snapshot - Validated snapshot.
 * @param config - Trimmed config.
 * @param blog - Blog day map.
 * @returns The model the UI renders and embeds.
 */
export function assembleActivityModel(
  snapshot: ActivitySnapshot,
  config: ActivityConfig,
  blog: DayCounts,
): ActivityModel {
  const { windowEnd } = snapshot;
  const sources: ActivitySources = {
    windowEnd,
    leetcode: snapshot.leetcode,
    htb: snapshot.htb,
    blog,
  };
  const available: SourceAvailability = {
    leetcode: snapshot.leetcode.available,
    htb: snapshot.htb.available,
  };
  const views = {} as Record<ActivityView, ViewModel>;
  for (const view of ACTIVITY_VIEWS) {
    const metrics = viewMetrics(sources, view);
    views[view] = {
      counts: viewCounts(sources, view),
      metrics,
      note: viewNote(view, config, snapshot, metrics),
    };
  }
  const cells = gridCells(windowEnd).map((cell) => {
    const merged = mergeDay(sources, cell.date);
    return {
      ...cell,
      focusable: cell.eligible,
      level: cell.eligible ? intensityLevel(merged.total) : 0,
      detail: cell.eligible
        ? dayDetail(cell.date, DEFAULT_VIEW, merged, available)
        : "",
    } satisfies ModelCell;
  });
  const start = startWeekSunday(windowEnd);
  const payloadViews = {} as Record<
    ActivityView,
    { metrics: ViewMetrics; note: string }
  >;
  for (const view of ACTIVITY_VIEWS) {
    payloadViews[view] = {
      metrics: views[view].metrics,
      note: views[view].note,
    };
  }
  return {
    windowEnd,
    startWeekSunday: start,
    defaultView: DEFAULT_VIEW,
    options: VIEW_OPTIONS,
    available,
    cells,
    views,
    payload: {
      start,
      eligible: cells.filter((cell) => cell.eligible).length,
      available,
      days: {
        leetcode: available.leetcode
          ? offsets(snapshot.leetcode.days, start, windowEnd)
          : {},
        blog: offsets(blog, start, windowEnd),
        htb: available.htb ? offsets(snapshot.htb.days, start, windowEnd) : {},
      },
      views: payloadViews,
    },
  };
}

/**
 * Loads config, snapshot, and Blog content, then assembles the model. Reads
 * local files only; never calls LeetCode or Hack The Box.
 *
 * @param options - Optional path overrides.
 * @returns The model the UI renders and embeds.
 */
export function buildActivityModel(
  options: ActivityModelOptions = {},
): ActivityModel {
  const snapshot =
    options.snapshotPath === undefined
      ? loadActivitySnapshot()
      : loadActivitySnapshot(options.snapshotPath);
  const config =
    options.configPath === undefined
      ? loadActivityConfig()
      : loadActivityConfig(options.configPath);
  const blog = blogActivity(snapshot.windowEnd, options.blogRoot);
  return assembleActivityModel(snapshot, config, blog);
}
