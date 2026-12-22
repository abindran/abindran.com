import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test, vi } from "vitest";
import {
  activityConfigPath,
  loadActivityConfig,
  parseActivityConfig,
} from "../../apps/main/src/lib/activity-config.ts";
import {
  activitySnapshotPath,
  loadActivitySnapshot,
  parseActivitySnapshot,
} from "../../apps/main/src/lib/activity-snapshot.ts";
import {
  HTB_UNAVAILABLE,
  LEETCODE_QUERY,
  LEETCODE_UNAVAILABLE,
  LEETCODE_URL,
  UPSTREAM_TIMEOUT_MS,
  calendarDays,
  fetchHtb,
  fetchLeetcode,
  htbActivityUrl,
  htbFromDays,
  main,
  mapHtbActivity,
  parseSubmissionCalendar,
  produceSnapshot,
  serializeSnapshot,
  snapshotOutPath,
  windowYears,
  type FetchLike,
  type FetchResponse,
} from "../../scripts/activity/snapshot.ts";
import { ROOT, run, useTempDirs } from "../helpers.ts";

const tempDir = useTempDirs();
const NOW = new Date("2026-12-21T12:00:00.000Z");
const WINDOW_END = "2026-12-21";
const TOKEN = "htb-secret-token-value";

interface Call {
  readonly url: string;
  readonly method: string;
  readonly headers: Readonly<Record<string, string>>;
  readonly body: string | undefined;
}

function seconds(day: string, hour = 12): string {
  return String(
    Date.parse(`${day}T${String(hour).padStart(2, "0")}:00:00Z`) / 1000,
  );
}

function response(body: unknown, ok = true): FetchResponse {
  return { ok, json: () => Promise.resolve(body) };
}

function leetcodeBody(
  calendar: Record<string, number>,
  extra: Record<string, unknown> = {},
): unknown {
  return {
    data: {
      matchedUser: {
        userCalendar: {
          activeYears: [2025, 2026],
          streak: 12,
          totalActiveDays: 40,
          submissionCalendar: JSON.stringify(calendar),
          ...extra,
        },
      },
    },
  };
}

function recorder(
  handler: (call: Call) => FetchResponse | Promise<FetchResponse>,
): { readonly fetchImpl: FetchLike; readonly calls: Call[] } {
  const calls: Call[] = [];
  const fetchImpl: FetchLike = (url, init) => {
    const call = {
      url,
      method: init.method,
      headers: init.headers,
      body: init.body,
    };
    calls.push(call);
    return Promise.resolve(handler(call));
  };
  return { fetchImpl, calls };
}

function writeConfig(leetcodeUsername: string, htbUserId: string): string {
  const path = join(tempDir(), "activity-config.json");
  writeFileSync(path, JSON.stringify({ leetcodeUsername, htbUserId }));
  return path;
}

function variables(call: Call): Record<string, unknown> {
  return (
    JSON.parse(call.body ?? "{}") as { variables: Record<string, unknown> }
  ).variables;
}

describe("activity config and snapshot loaders", () => {
  test("[REQ-HEAT-003] whitespace-only username is unconfigured and values are trimmed", () => {
    expect(
      parseActivityConfig({ leetcodeUsername: "   ", htbUserId: "" }, "c"),
    ).toEqual({
      leetcodeUsername: "",
      htbUserId: "",
      leetcodeConfigured: false,
      htbUserIdConfigured: false,
    });
    expect(
      parseActivityConfig(
        { leetcodeUsername: " abindranr ", htbUserId: " 42 " },
        "c",
      ),
    ).toEqual({
      leetcodeUsername: "abindranr",
      htbUserId: "42",
      leetcodeConfigured: true,
      htbUserIdConfigured: true,
    });
  });

  test("[REQ-HEAT-003] config rejects unknown keys, non-objects, and non-strings", () => {
    expect(() =>
      parseActivityConfig({ leetcodeUsername: "", htbUserId: "", x: 1 }, "c"),
    ).toThrow("activity: c: unknown key x");
    expect(() => parseActivityConfig([], "c")).toThrow(
      "config is not an object",
    );
    expect(() => parseActivityConfig(null, "c")).toThrow(
      "config is not an object",
    );
    expect(() =>
      parseActivityConfig({ leetcodeUsername: 1, htbUserId: "" }, "c"),
    ).toThrow("leetcodeUsername is not a string");
    const missing = join(tempDir(), "missing.json");
    expect(() => loadActivityConfig(missing)).toThrow(
      `activity: ${missing}: unreadable config`,
    );
  });

  test("[REQ-HEAT-003] config and snapshot paths honor overrides relative to cwd", () => {
    expect(activityConfigPath({}, ROOT)).toBe(
      join(ROOT, "apps/main/src/data/activity-config.json"),
    );
    expect(activityConfigPath({ ACTIVITY_CONFIG_PATH: "a.json" }, "/x")).toBe(
      "/x/a.json",
    );
    expect(
      activityConfigPath({ ACTIVITY_CONFIG_PATH: "/abs.json" }, "/x"),
    ).toBe("/abs.json");
    expect(activitySnapshotPath({}, join(ROOT, "apps/main"))).toBe(
      join(ROOT, "apps/main/src/data/activity-snapshot.json"),
    );
    expect(
      activitySnapshotPath({ ACTIVITY_SNAPSHOT_PATH: "s.json" }, "/y"),
    ).toBe("/y/s.json");
    expect(snapshotOutPath({}, ROOT)).toBe(
      join(ROOT, "apps/main/src/data/activity-snapshot.json"),
    );
    expect(snapshotOutPath({ ACTIVITY_SNAPSHOT_OUT: "o.json" }, "/z")).toBe(
      "/z/o.json",
    );
  });

  test("[REQ-HEAT-003] the committed config and snapshot validate", () => {
    const config = loadActivityConfig(activityConfigPath({}, ROOT));
    expect(typeof config.leetcodeUsername).toBe("string");
    const snapshot = loadActivitySnapshot(activitySnapshotPath({}, ROOT));
    expect(snapshot.windowEnd).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(JSON.stringify(snapshot)).not.toMatch(/token/i);
  });

  test("[REQ-HEAT-003] snapshot validation rejects malformed shapes", () => {
    const good = JSON.parse(
      readFileSync(
        join(ROOT, "tests/fixtures/main-activity/activity-snapshot.json"),
        "utf8",
      ),
    ) as Record<string, unknown>;
    expect(parseActivitySnapshot(good, "s").leetcode.streak).toBe(12);
    const cases: [Record<string, unknown>, string][] = [
      [{ ...good, generatedAt: "2026-12-21" }, "generatedAt"],
      [{ ...good, windowEnd: "2026-02-30" }, "windowEnd"],
      [{ ...good, leetcode: [] }, "leetcode is not an object"],
      [
        { ...good, htb: { available: "no", limitedHistory: false, days: {} } },
        "htb.available is not a boolean",
      ],
      [
        {
          ...good,
          leetcode: {
            available: true,
            streak: -1,
            totalActiveDays: 0,
            days: {},
          },
        },
        "leetcode.streak",
      ],
      [
        {
          ...good,
          htb: { available: true, limitedHistory: false, days: { x: 1 } },
        },
        "invalid day x",
      ],
      [
        {
          ...good,
          htb: {
            available: true,
            limitedHistory: false,
            days: { "2026-12-01": 0 },
          },
        },
        "is not a positive integer",
      ],
    ];
    for (const [raw, reason] of cases) {
      expect(() => parseActivitySnapshot(raw, "s")).toThrow(reason);
    }
    expect(() => loadActivitySnapshot(join(tempDir(), "none.json"))).toThrow(
      "unreadable snapshot",
    );
  });
});

describe("LeetCode producer", () => {
  test("[REQ-HEAT-003] submissionCalendar parses JSON strings and objects into positive counts", () => {
    expect(parseSubmissionCalendar('{"1": 2, "2": 0, "x": 3}')).toEqual({
      "1": 2,
    });
    expect(parseSubmissionCalendar({ "5": 1, "6": 1.5 })).toEqual({ "5": 1 });
    expect(() => parseSubmissionCalendar("[]")).toThrow("not an object");
    expect(() => parseSubmissionCalendar("{")).toThrow();
  });

  test("[REQ-HEAT-003] timestamps convert to UTC days, sum per day, and keep only eligible days", () => {
    expect(
      calendarDays(
        {
          [seconds("2026-12-21", 1)]: 1,
          [seconds("2026-12-21", 23)]: 2,
          [seconds("2025-12-28", 0)]: 4,
          [seconds("2025-12-27", 23)]: 9,
          [seconds("2026-12-22", 0)]: 9,
        },
        WINDOW_END,
      ),
    ).toEqual({ "2025-12-28": 4, "2026-12-21": 3 });
    expect(windowYears(WINDOW_END)).toEqual([2025, 2026]);
    expect(windowYears("2026-06-30")).toEqual([2025, 2026]);
  });

  test("[REQ-HEAT-003] the producer POSTs the calendar query to leetcode.com/graphql and merges earlier window years", async () => {
    const { fetchImpl, calls } = recorder((call) =>
      variables(call)["year"] === 2025
        ? response(
            leetcodeBody(
              { [seconds("2025-12-30")]: 3, [seconds("2025-06-01")]: 8 },
              { streak: 99 },
            ),
          )
        : response(leetcodeBody({ [seconds("2026-12-21")]: 2 })),
    );
    const result = await fetchLeetcode("abindranr", WINDOW_END, fetchImpl);
    expect(result).toEqual({
      available: true,
      streak: 12,
      totalActiveDays: 40,
      days: { "2025-12-30": 3, "2026-12-21": 2 },
    });
    expect(calls).toHaveLength(2);
    for (const call of calls) {
      expect(call.url).toBe(LEETCODE_URL);
      expect(call.url).toBe("https://leetcode.com/graphql");
      expect(call.method).toBe("POST");
      expect(call.headers).toEqual({ "content-type": "application/json" });
      const body = JSON.parse(call.body ?? "{}") as { query: string };
      expect(body.query).toBe(LEETCODE_QUERY);
    }
    expect(LEETCODE_QUERY).toMatch(
      /matchedUser\(username: \$username\) \{ userCalendar\(year: \$year\) \{ activeYears streak totalActiveDays submissionCalendar \} \}/,
    );
    expect(variables(calls[0] as Call)).toEqual({ username: "abindranr" });
    expect(variables(calls[1] as Call)).toEqual({
      username: "abindranr",
      year: 2025,
    });
  });

  test("[REQ-HEAT-003] years outside activeYears are skipped and missing activeYears requests them", async () => {
    const skip = recorder(() =>
      response(leetcodeBody({}, { activeYears: [2026] })),
    );
    await fetchLeetcode("u", WINDOW_END, skip.fetchImpl);
    expect(skip.calls).toHaveLength(1);
    const unknown = recorder(() =>
      response(
        leetcodeBody(
          {},
          { activeYears: null, streak: 1.5, totalActiveDays: "x" },
        ),
      ),
    );
    expect(await fetchLeetcode("u", WINDOW_END, unknown.fetchImpl)).toEqual({
      available: true,
      streak: 0,
      totalActiveDays: 0,
      days: {},
    });
    expect(unknown.calls).toHaveLength(2);
  });

  test("[REQ-HEAT-003] null matchedUser, non-OK, thrown fetch, and bad JSON degrade to unavailable", async () => {
    const cases: FetchLike[] = [
      () => Promise.resolve(response({ data: { matchedUser: null } })),
      () => Promise.resolve(response({}, false)),
      () => Promise.reject(new Error("network down")),
      () =>
        Promise.resolve({
          ok: true,
          json: () => Promise.reject(new SyntaxError("bad json")),
        }),
      () =>
        Promise.resolve(
          response(leetcodeBody({}, { submissionCalendar: "not json" })),
        ),
    ];
    for (const fetchImpl of cases) {
      expect(await fetchLeetcode("u", WINDOW_END, fetchImpl)).toEqual(
        LEETCODE_UNAVAILABLE,
      );
    }
    const laterFailure = recorder((call) =>
      variables(call)["year"] === 2025
        ? response({}, false)
        : response(leetcodeBody({ [seconds("2026-12-21")]: 2 })),
    );
    expect(
      await fetchLeetcode("u", WINDOW_END, laterFailure.fetchImpl),
    ).toEqual(LEETCODE_UNAVAILABLE);
  });

  test("[REQ-HEAT-010] [REQ-HEAT-005] every upstream request carries a timeout signal and a timeout degrades the source", async () => {
    expect(UPSTREAM_TIMEOUT_MS).toBe(15_000);
    const signals: (AbortSignal | undefined)[] = [];
    const capture: FetchLike = (_url, init) => {
      signals.push(init.signal);
      return Promise.resolve(response({}));
    };
    await fetchLeetcode("u", WINDOW_END, capture);
    await fetchHtb("1", TOKEN, WINDOW_END, capture);
    expect(signals).toHaveLength(2);
    for (const signal of signals) {
      expect(signal).toBeInstanceOf(AbortSignal);
      expect(signal?.aborted).toBe(false);
    }
    const timedOut: FetchLike = () =>
      Promise.reject(new DOMException("timed out", "TimeoutError"));
    expect(await fetchLeetcode("u", WINDOW_END, timedOut)).toEqual(
      LEETCODE_UNAVAILABLE,
    );
    expect(await fetchHtb("1", TOKEN, WINDOW_END, timedOut)).toEqual(
      HTB_UNAVAILABLE,
    );
  });

  test("[REQ-HEAT-003] whitespace username makes no upstream call and writes an unavailable LeetCode block", async () => {
    const { fetchImpl, calls } = recorder(() => response({}));
    const outPath = join(tempDir(), "out.json");
    const snapshot = await produceSnapshot({
      env: {},
      now: () => NOW,
      fetchImpl,
      configPath: writeConfig("   ", ""),
      outPath,
    });
    expect(calls).toHaveLength(0);
    expect(snapshot.leetcode).toEqual(LEETCODE_UNAVAILABLE);
    expect(readFileSync(outPath, "utf8")).toBe(serializeSnapshot(snapshot));
  });

  test("[REQ-HEAT-003] the producer writes Spec key order with generatedAt and its UTC windowEnd", async () => {
    const { fetchImpl } = recorder(() =>
      response(leetcodeBody({ [seconds("2026-12-21")]: 2 })),
    );
    const dir = tempDir();
    const snapshot = await produceSnapshot({
      env: { ACTIVITY_SNAPSHOT_OUT: "nested/out.json" },
      cwd: dir,
      now: () => new Date("2026-12-21T23:59:59.000Z"),
      fetchImpl,
      configPath: writeConfig("abindranr", ""),
    });
    const text = readFileSync(join(dir, "nested/out.json"), "utf8");
    expect(snapshot.windowEnd).toBe("2026-12-21");
    expect(text.endsWith("\n")).toBe(true);
    const parsed = JSON.parse(text) as Record<string, Record<string, unknown>>;
    expect(Object.keys(parsed)).toEqual([
      "generatedAt",
      "windowEnd",
      "leetcode",
      "htb",
    ]);
    expect(Object.keys(parsed["leetcode"] ?? {})).toEqual([
      "available",
      "streak",
      "totalActiveDays",
      "days",
    ]);
    expect(Object.keys(parsed["htb"] ?? {})).toEqual([
      "available",
      "limitedHistory",
      "days",
    ]);
    expect(parsed["generatedAt"]).toBe("2026-12-21T23:59:59.000Z");
    expect(parseActivitySnapshot(parsed, "out").leetcode.days).toEqual({
      "2026-12-21": 2,
    });
  });
  test("[REQ-HEAT-003] without injected fetch or clock the producer uses global fetch and the current time", async () => {
    const fetchSpy = vi.fn((url: string) => {
      void url;
      return Promise.resolve(response(leetcodeBody({}, { activeYears: [] })));
    });
    vi.stubGlobal("fetch", fetchSpy);
    try {
      const before = Date.now();
      const snapshot = await produceSnapshot({
        env: {},
        configPath: writeConfig("abindranr", ""),
        outPath: join(tempDir(), "out.json"),
      });
      expect(Date.parse(snapshot.generatedAt)).toBeGreaterThanOrEqual(before);
      expect(snapshot.leetcode.available).toBe(true);
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(fetchSpy.mock.calls[0]?.[0]).toBe(LEETCODE_URL);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("Hack The Box producer", () => {
  test("[REQ-HEAT-005] HTB needs both a trimmed user id and a trimmed HTB_APP_TOKEN", async () => {
    const { fetchImpl, calls } = recorder(() => response({ info: [] }));
    for (const [id, token] of [
      ["42", ""],
      ["42", "   "],
      ["  ", TOKEN],
    ] as const) {
      const snapshot = await produceSnapshot({
        env: { HTB_APP_TOKEN: token },
        now: () => NOW,
        fetchImpl,
        configPath: writeConfig("", id),
        outPath: join(tempDir(), "out.json"),
      });
      expect(snapshot.htb).toEqual(HTB_UNAVAILABLE);
    }
    expect(calls).toHaveLength(0);
  });

  test("[REQ-HEAT-005] the producer GETs the v4 activity URL with a Bearer token and never writes the token", async () => {
    const { fetchImpl, calls } = recorder(() =>
      response({
        info: [
          { object_type: "machine", date: "2026-12-20T10:00:00.000Z" },
          { object_type: "Challenge", date: "2026-12-20T22:00:00Z" },
          { type: "fortress", date: "2026-03-01" },
          { object_type: 7, type: "ENDGAME", date: "2026-03-01T01:00:00Z" },
          { object_type: "user", date: "2026-03-01T01:00:00Z" },
          { object_type: "machine", date: "not a date" },
          { object_type: "machine", date: 5 },
          { date: "2026-03-01" },
          "bad",
          null,
        ],
      }),
    );
    const outPath = join(tempDir(), "out.json");
    const snapshot = await produceSnapshot({
      env: { HTB_APP_TOKEN: `  ${TOKEN}  ` },
      now: () => NOW,
      fetchImpl,
      configPath: writeConfig("", " 1234 "),
      outPath,
    });
    expect(calls).toEqual([
      {
        url: "https://www.hackthebox.com/api/v4/profile/activity/1234",
        method: "GET",
        headers: {
          accept: "application/json",
          authorization: `Bearer ${TOKEN}`,
        },
        body: undefined,
      },
    ]);
    expect(snapshot.htb).toEqual({
      available: true,
      limitedHistory: true,
      days: { "2026-03-01": 2, "2026-12-20": 2 },
    });
    expect(readFileSync(outPath, "utf8")).not.toContain(TOKEN);
    expect(htbActivityUrl("99")).toBe(
      "https://www.hackthebox.com/api/v4/profile/activity/99",
    );
  });

  test("[REQ-HEAT-005] HTB non-OK, thrown fetch, and malformed payloads degrade to unavailable", async () => {
    const cases: FetchLike[] = [
      () => Promise.resolve(response({}, false)),
      () => Promise.reject(new Error(`boom ${TOKEN}`)),
      () => Promise.resolve(response([])),
      () => Promise.resolve(response({ info: "x" })),
    ];
    for (const fetchImpl of cases) {
      expect(await fetchHtb("1", TOKEN, WINDOW_END, fetchImpl)).toEqual(
        HTB_UNAVAILABLE,
      );
    }
    expect(() => mapHtbActivity(null)).toThrow("not an object");
  });

  test("[REQ-HEAT-005] limitedHistory is false for an empty feed, true when the oldest day is after startWeekSunday, false on or before it", async () => {
    const empty = recorder(() => response({ info: null }));
    expect(await fetchHtb("1", TOKEN, WINDOW_END, empty.fetchImpl)).toEqual({
      available: true,
      limitedHistory: false,
      days: {},
    });
    expect(htbFromDays([], WINDOW_END).limitedHistory).toBe(false);
    expect(htbFromDays(["2025-12-29", "2026-12-01"], WINDOW_END)).toEqual({
      available: true,
      limitedHistory: true,
      days: { "2025-12-29": 1, "2026-12-01": 1 },
    });
    expect(htbFromDays(["2025-12-28"], WINDOW_END).limitedHistory).toBe(false);
    expect(htbFromDays(["2026-12-01", "2024-01-01"], WINDOW_END)).toEqual({
      available: true,
      limitedHistory: false,
      days: { "2026-12-01": 1 },
    });
  });
});

describe("producer exit", () => {
  test("[REQ-HEAT-010] LeetCode failure with HTB unconfigured still writes the snapshot and exits 0", async () => {
    const outPath = join(tempDir(), "out.json");
    const lines: string[] = [];
    const code = await main(
      {
        env: { HTB_APP_TOKEN: "" },
        now: () => NOW,
        fetchImpl: () => Promise.reject(new Error("offline")),
        configPath: writeConfig("abindranr", ""),
        outPath,
      },
      (line) => lines.push(line),
    );
    expect(code).toBe(0);
    expect(lines).toEqual([]);
    const written = loadActivitySnapshot(outPath);
    expect(written.leetcode).toEqual(LEETCODE_UNAVAILABLE);
    expect(written.htb).toEqual(HTB_UNAVAILABLE);
  });

  test("[REQ-HEAT-010] config and snapshot IO failures exit non-zero with one activity line and no token", async () => {
    const dir = tempDir();
    const lines: string[] = [];
    const missing = join(dir, "missing.json");
    expect(
      await main({ configPath: missing }, (line) => lines.push(line)),
    ).toBe(1);
    expect(
      await main(
        {
          env: {},
          now: () => NOW,
          configPath: writeConfig("", ""),
          outPath: dir,
        },
        (line) => lines.push(line),
      ),
    ).toBe(1);
    expect(
      await main(
        {
          env: { HTB_APP_TOKEN: TOKEN },
          now: () => {
            throw new Error(`clock failed ${TOKEN}\nsecond line`);
          },
          configPath: writeConfig("", ""),
        },
        (line) => lines.push(line),
      ),
    ).toBe(1);
    expect(
      await main(
        {
          env: {},
          now: () => {
            throw "plain";
          },
          configPath: writeConfig("", ""),
        },
        (line) => lines.push(line),
      ),
    ).toBe(1);
    expect(lines).toEqual([
      `activity: ${missing}: unreadable config\n`,
      `activity: ${dir}: cannot write snapshot\n`,
      "activity: snapshot: clock failed [redacted]\n",
      "activity: snapshot: plain\n",
    ]);
    const stderr = vi
      .spyOn(process.stderr, "write")
      .mockImplementation(() => true);
    try {
      expect(await main({ configPath: missing })).toBe(1);
      expect(stderr).toHaveBeenCalledWith(
        `activity: ${missing}: unreadable config\n`,
      );
    } finally {
      stderr.mockRestore();
    }
  });

  test(
    "[REQ-HEAT-010] the activity:snapshot CLI exits 0 with the empty fixture config and leaves the committed files alone",
    { timeout: 60_000 },
    () => {
      const before = readFileSync(
        join(ROOT, "apps/main/src/data/activity-snapshot.json"),
        "utf8",
      );
      const out = join(tempDir(), "cli.json");
      const result = run(
        process.execPath,
        [
          "--disable-warning=ExperimentalWarning",
          "scripts/activity/snapshot.ts",
        ],
        {
          env: {
            ACTIVITY_CONFIG_PATH:
              "tests/fixtures/main-activity-empty/activity-config.json",
            ACTIVITY_SNAPSHOT_OUT: out,
            HTB_APP_TOKEN: "",
          },
        },
      );
      expect(result.status).toBe(0);
      expect(result.stderr).toBe("");
      const written = loadActivitySnapshot(out);
      expect(written.leetcode.available).toBe(false);
      expect(written.htb.available).toBe(false);
      expect(
        readFileSync(
          join(ROOT, "apps/main/src/data/activity-snapshot.json"),
          "utf8",
        ),
      ).toBe(before);
    },
  );
});
