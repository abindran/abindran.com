import { intensityLevel } from "../lib/activity-intensity.ts";
import {
  ACTIVITY_VIEWS,
  dayDetail,
  type ActivityView,
  type DayBreakdown,
} from "../lib/activity-merge.ts";
import type { ActivityPayload } from "../lib/activity-model.ts";
import { addDays } from "../lib/activity-window.ts";

function isView(value: string | undefined): value is ActivityView {
  return (ACTIVITY_VIEWS as readonly string[]).includes(value ?? "");
}

function initActivity(section: HTMLElement): void {
  const source = section.querySelector("script[data-activity-model]");
  const foundGrid = section.querySelector<HTMLElement>("[data-activity-grid]");
  const foundDetail = section.querySelector<HTMLElement>(
    "[data-activity-detail]",
  );
  const foundNote = section.querySelector<HTMLElement>("[data-activity-note]");
  if (!source || !foundGrid || !foundDetail || !foundNote) {
    return;
  }
  const grid: HTMLElement = foundGrid;
  const detail: HTMLElement = foundDetail;
  const note: HTMLElement = foundNote;
  const payload = JSON.parse(source.textContent ?? "{}") as ActivityPayload;
  const cells = Array.from(grid.children) as HTMLElement[];
  const dates = cells.map((_, index) => addDays(payload.start, index));
  const buttons = Array.from(
    section.querySelectorAll<HTMLButtonElement>("button[data-view]"),
  );
  const prompt = detail.textContent ?? "";

  function breakdown(index: number): DayBreakdown {
    const key = String(index);
    const leetcode = payload.days.leetcode[key] ?? 0;
    const blog = payload.days.blog[key] ?? 0;
    const htb = payload.days.htb[key] ?? 0;
    return { leetcode, blog, htb, total: leetcode + blog + htb };
  }

  function render(view: ActivityView): void {
    section.dataset["view"] = view;
    cells.forEach((cell, index) => {
      const date = dates[index] ?? "";
      cell.dataset["date"] = date;
      if (index >= payload.eligible) {
        cell.dataset["l"] = "0";
        cell.removeAttribute("tabindex");
        cell.setAttribute("aria-hidden", "true");
        return;
      }
      const counts = breakdown(index);
      const n = view === "all" ? counts.total : counts[view];
      const text = dayDetail(date, view, counts, payload.available);
      cell.dataset["l"] = String(intensityLevel(n));
      cell.tabIndex = 0;
      cell.setAttribute("role", "img");
      cell.setAttribute("aria-label", text);
      cell.title = text;
    });
    const metrics = payload.views[view].metrics;
    for (const [name, value] of Object.entries(metrics)) {
      const target = section.querySelector(`[data-metric="${name}"]`);
      if (target) {
        target.textContent = String(value);
      }
    }
    note.textContent = payload.views[view].note;
    note.hidden = payload.views[view].note === "";
    detail.textContent = prompt;
    for (const button of buttons) {
      button.setAttribute(
        "aria-pressed",
        button.dataset["view"] === view ? "true" : "false",
      );
    }
  }

  function reveal(event: Event): void {
    const cell = event.target;
    if (
      cell instanceof HTMLElement &&
      cell.parentElement === grid &&
      cell.hasAttribute("aria-label")
    ) {
      detail.textContent = cell.getAttribute("aria-label");
    }
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const view = button.dataset["view"];
      if (isView(view)) {
        render(view);
      }
    });
  }
  grid.addEventListener("focusin", reveal);
  grid.addEventListener("mouseover", reveal);
  const initial = section.dataset["view"];
  render(isView(initial) ? initial : "all");
}

for (const section of document.querySelectorAll<HTMLElement>(
  "[data-activity]",
)) {
  initActivity(section);
}
