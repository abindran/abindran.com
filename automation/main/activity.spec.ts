import { expect, test, type Page } from "@playwright/test";
import { siteUrl } from "../fixtures.ts";

const UPSTREAM = /leetcode\.com|hackthebox\.com/;
const PADDING = [
  "2026-12-22",
  "2026-12-23",
  "2026-12-24",
  "2026-12-25",
  "2026-12-26",
];

function watchUpstream(page: Page): string[] {
  const hits: string[] = [];
  page.on("request", (request) => {
    if (UPSTREAM.test(request.url())) {
      hits.push(request.url());
    }
  });
  return hits;
}

function section(page: Page) {
  return page.locator('section[aria-labelledby="home-activity-heading"]');
}

function cell(page: Page, date: string) {
  return section(page).locator(
    `[data-activity-grid] > span[data-date="${date}"]`,
  );
}

function metric(page: Page, name: "streak" | "activeDays") {
  return section(page).locator(`[data-metric="${name}"]`);
}

test(
  "Activity sits after Latest posts and before Connect with four views and switches without navigation",
  { tag: ["@REQ-HEAT-001"] },
  async ({ page }) => {
    const upstream = watchUpstream(page);
    await page.goto(`${siteUrl("main")}/`);
    const activity = section(page);
    await expect(
      activity.getByRole("heading", { level: 2, name: "Activity" }),
    ).toBeVisible();
    const order = await page.evaluate(() => {
      const latest = document.querySelector(
        'section[aria-labelledby="home-latest-heading"]',
      );
      const activity = document.querySelector(
        'section[aria-labelledby="home-activity-heading"]',
      );
      const connect = document.querySelector(
        'section[aria-labelledby="home-connect-heading"]',
      );
      if (!latest || !activity || !connect) {
        return "missing";
      }
      const after = Node.DOCUMENT_POSITION_FOLLOWING;
      if ((latest.compareDocumentPosition(activity) & after) === 0) {
        return "activity";
      }
      if ((activity.compareDocumentPosition(connect) & after) === 0) {
        return "connect";
      }
      return "ok";
    });
    expect(order).toBe("ok");
    const buttons = activity.locator("button[data-view]");
    await expect(buttons).toHaveText([
      "All",
      "LeetCode",
      "Blog",
      "Hack The Box",
    ]);
    const names = ["All (Cumulative)", "LeetCode", "Blog", "Hack The Box"];
    for (const name of names) {
      await expect(
        activity.getByRole("button", { name, exact: true }),
      ).toHaveCount(1);
    }
    await expect(
      activity.getByRole("button", { name: "All (Cumulative)" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(activity.locator("[data-activity-grid] > span")).toHaveCount(
      364,
    );
    await page.evaluate(() => {
      (window as unknown as { activityMarker: number }).activityMarker = 1;
    });
    const url = page.url();
    await activity.getByRole("button", { name: "Blog", exact: true }).click();
    await expect(activity).toHaveAttribute("data-view", "blog");
    await expect(
      activity.getByRole("button", { name: "Blog", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      activity.getByRole("button", { name: "All (Cumulative)" }),
    ).toHaveAttribute("aria-pressed", "false");
    expect(page.url()).toBe(url);
    expect(
      await page.evaluate(
        () => (window as unknown as { activityMarker?: number }).activityMarker,
      ),
    ).toBe(1);
    expect(upstream).toEqual([]);
  },
);

test(
  "with LeetCode and HTB unavailable, Activity shows unavailable copy, All equals Blog, and the homepage stays usable",
  { tag: ["@REQ-HEAT-010", "@REQ-HEAT-005"] },
  async ({ page }) => {
    const upstream = watchUpstream(page);
    const response = await page.goto(`${siteUrl("mainActivityEmpty")}/`);
    expect(response?.status()).toBe(200);
    const html = (await response?.text()) ?? "";
    expect(html).not.toMatch(/HTB_APP_TOKEN|Bearer /);
    const activity = section(page);
    const note = activity.locator("[data-activity-note]");
    await expect(note).toBeHidden();
    await expect(cell(page, "2026-12-21")).toHaveAttribute(
      "aria-label",
      "2026-12-21: 1 total (Blog 1)",
    );
    await expect(cell(page, "2026-12-21")).toHaveAttribute("data-l", "1");
    await expect(metric(page, "streak")).toHaveText("1");
    await expect(metric(page, "activeDays")).toHaveText("1");
    await activity
      .getByRole("button", { name: "LeetCode", exact: true })
      .click();
    await expect(note).toBeVisible();
    await expect(note).toHaveText(
      "LeetCode activity is unavailable. No LeetCode username is configured.",
    );
    await expect(metric(page, "streak")).toHaveText("0");
    await expect(metric(page, "activeDays")).toHaveText("0");
    await expect(
      activity.locator('[data-activity-grid] > span:not([data-l="0"])'),
    ).toHaveCount(0);
    await activity
      .getByRole("button", { name: "Hack The Box", exact: true })
      .click();
    await expect(note).toHaveText(
      "Hack The Box activity is unavailable. No Hack The Box profile is configured.",
    );
    await expect(metric(page, "streak")).toHaveText("0");
    await activity.getByRole("button", { name: "Blog", exact: true }).click();
    await expect(note).toBeHidden();
    await expect(cell(page, "2026-12-21")).toHaveAttribute(
      "aria-label",
      "2026-12-21: Blog 1",
    );
    await expect(metric(page, "streak")).toHaveText("1");
    await expect(page.locator("section.home-hero")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Featured projects" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Latest from Abindran Blog" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Connect" })).toBeVisible();
    await expect(
      page.locator('nav a[href="https://blog.abindran.com"]'),
    ).toBeVisible();
    expect(upstream).toEqual([]);
  },
);

test(
  "the fixture grid has 52 Sunday-first columns and non-focusable level 0 padding after windowEnd",
  { tag: ["@REQ-HEAT-002"] },
  async ({ page }) => {
    await page.goto(`${siteUrl("mainActivity")}/`);
    const cells = section(page).locator("[data-activity-grid] > span");
    await expect(cells).toHaveCount(364);
    await expect(cells.first()).toHaveAttribute("data-date", "2025-12-28");
    await expect(cells.last()).toHaveAttribute("data-date", "2026-12-26");
    const geometry = await cells.evaluateAll((elements) => {
      const lefts = new Set(
        elements.map((element) =>
          Math.round(element.getBoundingClientRect().left),
        ),
      );
      const tops = new Set(
        elements.map((element) =>
          Math.round(element.getBoundingClientRect().top),
        ),
      );
      const first = elements[0]?.getBoundingClientRect();
      const second = elements[1]?.getBoundingClientRect();
      const eighth = elements[7]?.getBoundingClientRect();
      return {
        columns: lefts.size,
        rows: tops.size,
        sundayAboveMonday: (first?.top ?? 0) < (second?.top ?? 0),
        nextWeekRight: (first?.left ?? 0) < (eighth?.left ?? 0),
      };
    });
    expect(geometry).toEqual({
      columns: 52,
      rows: 7,
      sundayAboveMonday: true,
      nextWeekRight: true,
    });
    for (const date of PADDING) {
      const pad = cell(page, date);
      await expect(pad).toHaveAttribute("data-l", "0");
      await expect(pad).not.toHaveAttribute("tabindex", /.*/);
      await expect(pad).toHaveAttribute("aria-hidden", "true");
    }
    await expect(cell(page, "2026-12-21")).toHaveAttribute("tabindex", "0");
    await cell(page, "2026-12-21").focus();
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(
      () =>
        (document.activeElement as HTMLElement | null)?.dataset["date"] ?? "",
    );
    expect(PADDING).not.toContain(focused);
  },
);

test(
  "All merges LeetCode 2 and Blog 1 into combined count 3 with a per-source breakdown",
  { tag: ["@REQ-HEAT-006"] },
  async ({ page }) => {
    await page.goto(`${siteUrl("mainActivity")}/`);
    const day = cell(page, "2026-12-14");
    await expect(day).toHaveAttribute("data-l", "2");
    await expect(day).toHaveAttribute(
      "aria-label",
      "2026-12-14: 3 total (LeetCode 2, Blog 1)",
    );
    await day.focus();
    await expect(section(page).locator("[data-activity-detail]")).toHaveText(
      "2026-12-14: 3 total (LeetCode 2, Blog 1)",
    );
    await expect(section(page).locator("[data-activity-note]")).toBeHidden();
  },
);

test(
  "metrics follow the view: All computed, LeetCode snapshot streak 12, Blog computed streak 3",
  { tag: ["@REQ-HEAT-007"] },
  async ({ page }) => {
    await page.goto(`${siteUrl("mainActivity")}/`);
    const activity = section(page);
    await expect(metric(page, "streak")).toHaveText("3");
    await expect(metric(page, "activeDays")).toHaveText("6");
    await activity
      .getByRole("button", { name: "LeetCode", exact: true })
      .click();
    await expect(metric(page, "streak")).toHaveText("12");
    await expect(metric(page, "activeDays")).toHaveText("40");
    await expect(cell(page, "2026-12-14")).toHaveAttribute(
      "aria-label",
      "2026-12-14: LeetCode 2",
    );
    await activity.getByRole("button", { name: "Blog", exact: true }).click();
    await expect(metric(page, "streak")).toHaveText("3");
    await expect(metric(page, "activeDays")).toHaveText("4");
    await activity
      .getByRole("button", { name: "Hack The Box", exact: true })
      .click();
    await expect(metric(page, "streak")).toHaveText("0");
    await expect(metric(page, "activeDays")).toHaveText("0");
  },
);

test(
  "day cells take visible keyboard focus and expose date and count on focus and hover; switcher meets touch size",
  { tag: ["@REQ-HEAT-008"] },
  async ({ page }) => {
    await page.goto(`${siteUrl("mainActivity")}/`);
    const activity = section(page);
    for (const button of await activity.locator("button[data-view]").all()) {
      const box = await button.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
    }
    const blog = activity.getByRole("button", { name: "Blog", exact: true });
    await blog.click();
    await activity
      .getByRole("button", { name: "Hack The Box", exact: true })
      .focus();
    await page.keyboard.press("Tab");
    const first = cell(page, "2025-12-28");
    await expect(first).toBeFocused();
    const outline = await first.evaluate(
      (element) => getComputedStyle(element).outlineStyle,
    );
    expect(outline).not.toBe("none");
    const day = cell(page, "2026-12-19");
    await expect(day).toHaveAttribute("role", "img");
    await expect(day).toHaveAttribute("aria-label", "2026-12-19: Blog 1");
    await day.focus();
    await expect(day).toBeFocused();
    const detail = activity.locator("[data-activity-detail]");
    await expect(detail).toHaveText("2026-12-19: Blog 1");
    const other = cell(page, "2026-12-20");
    await other.hover();
    await expect(detail).toHaveText("2026-12-20: Blog 1");
    await expect(other).toHaveAttribute("title", "2026-12-20: Blog 1");
  },
);

test(
  "heatmap cells use the owner light and dark heatmap tokens",
  { tag: ["@REQ-HEAT-009"] },
  async ({ page }) => {
    const background = async (date: string) =>
      cell(page, date).evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      );
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto(`${siteUrl("mainActivity")}/`);
    await expect(cell(page, "2026-12-14")).toHaveAttribute("data-l", "2");
    expect(await background("2026-01-05")).toBe("rgb(235, 237, 240)");
    expect(await background("2026-12-14")).toBe("rgb(64, 196, 99)");
    expect(await background("2026-06-15")).toBe("rgb(33, 110, 57)");
    await page.emulateMedia({ colorScheme: "dark" });
    expect(await background("2026-01-05")).toBe("rgb(22, 27, 34)");
    expect(await background("2026-12-14")).toBe("rgb(0, 109, 50)");
    expect(await background("2026-06-15")).toBe("rgb(57, 211, 83)");
    await page.emulateMedia({ colorScheme: "light" });
    await page.evaluate(() => {
      document.documentElement.dataset["theme"] = "dark";
    });
    expect(await background("2026-12-22")).toBe("rgb(22, 27, 34)");
    expect(await background("2026-12-19")).toBe("rgb(14, 68, 41)");
  },
);
