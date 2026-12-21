import { describe, expect, test } from "vitest";
import {
  communityAnnouncement,
  whatsappShareUrl,
} from "../../apps/blog/src/lib/community-announce.ts";
import { previewRows } from "../../apps/blog/src/cms/preview-rows.ts";
import { codePoints } from "../../apps/blog/src/lib/distribute.ts";
import { readRepoFile } from "../helpers.ts";

describe("preview drawer", () => {
  test("[REQ-XPOST-001] seven platforms show counts, buttons, and the canonical URL", () => {
    const rows = previewRows({
      collection: "posts",
      slug: "fixture-post",
      title: "Fixture post",
      companion: "x".repeat(40),
    });
    expect(rows.map((row) => row.platform).slice(0, 7)).toEqual([
      "devto",
      "hashnode",
      "medium",
      "x",
      "linkedin",
      "bluesky",
      "reddit",
    ]);
    const shipped = rows.slice(0, 7);
    const x = shipped.find((row) => row.platform === "x");
    const medium = shipped.find((row) => row.platform === "medium");
    expect(x?.countLabel).toBe("40/280");
    expect(x?.button).toBe("Post");
    expect(medium?.button).toBe("Copy");
    for (const row of shipped) {
      expect(row.canonical).toBe(
        "https://blog.abindran.com/posts/fixture-post/",
      );
    }
    const cms = readRepoFile("apps/blog/public/cms.js");
    expect(cms).toContain('aria-label", "Previews"');
    expect(cms).toContain("Over the limit");
    expect(cms).toContain("/api/distribute/");
    expect(cms).toContain("Intl.Segmenter");
    expect(cms).toContain('aria-label="Tags"');
    expect(cms).toContain("tagsFromForm()");
    expect(cms).toContain('leaf.includes("/")');
    expect(cms).toContain("bodyLimit: 10000");
    expect(cms).toContain('platform.kind === "companion"');
    expect(cms).toContain("clearPlatformResults");
    expect(cms).toContain("syncResultsScope");
    expect(cms).toContain("bumpResultsGeneration");
    expect(cms).toContain("resultStillCurrent");
    expect(cms).toContain("requestGeneration");
    expect(cms).toContain('companionField.value = ""');
    expect(cms).toContain("isEntryEditorPath");
    expect(cms).toContain('dataset.cmsField = "platform"');
    expect(cms).toContain('dataset.cmsField = "count"');
    expect(cms).toContain('dataset.cmsField = "url"');
    expect(cms).toContain('dataset.cmsField = "actions"');
    expect(cms).toContain('dataset.cmsDrawer = "previews"');
    expect(cms).toContain('createElement("details")');
    expect(cms).toContain('createElement("summary")');
  });

  test("[REQ-XPOST-001] LinkedIn over-limit uses the companion plus canonical payload", () => {
    const short = previewRows({
      collection: "posts",
      slug: "fixture-post",
      title: "Fixture post",
      companion: "x".repeat(2990),
    });
    const linkedin = short.find((row) => row.platform === "linkedin");
    expect(linkedin?.overLimit).toBe(true);
    expect(linkedin?.countLabel).toBe("2990/3000");
  });

  test("[REQ-XPOST-001] Reddit over-limit covers title 300 and body 10000", () => {
    const titleOver = previewRows({
      collection: "posts",
      slug: "fixture-post",
      title: "t".repeat(301),
      companion: "",
      body: "ok",
    });
    expect(titleOver.find((row) => row.platform === "reddit")?.overLimit).toBe(
      true,
    );
    const bodyOver = previewRows({
      collection: "posts",
      slug: "fixture-post",
      title: "ok",
      companion: "",
      body: "b".repeat(10001),
    });
    expect(bodyOver.find((row) => row.platform === "reddit")?.overLimit).toBe(
      true,
    );
    const ok = previewRows({
      collection: "posts",
      slug: "fixture-post",
      title: "ok",
      companion: "",
      body: "b".repeat(10000),
    });
    expect(ok.find((row) => row.platform === "reddit")?.overLimit).toBe(false);
  });

  test("[REQ-TELE-001] [REQ-TELE-002] Telegram row order, N/4096, and over-limit Copy", () => {
    const rows = previewRows({
      collection: "posts",
      slug: "ship-notes",
      title: "Ship notes",
      companion: "Hook",
      tags: ["linux"],
    });
    expect(rows.map((row) => row.platform)).toEqual([
      "devto",
      "hashnode",
      "medium",
      "x",
      "linkedin",
      "bluesky",
      "reddit",
      "telegram",
      "whatsapp",
    ]);
    const announcement = communityAnnouncement({
      title: "Ship notes",
      companion: "Hook",
      canonical: "https://blog.abindran.com/posts/ship-notes/",
      tags: ["linux"],
    });
    const telegram = rows.find((row) => row.platform === "telegram");
    expect(telegram?.button).toBe("Post");
    expect(telegram?.countLabel).toBe(`${codePoints(announcement)}/4096`);
    expect(telegram?.overLimit).toBe(false);
    expect(telegram?.shareUrl).toBeUndefined();

    const over = previewRows({
      collection: "posts",
      slug: "ship-notes",
      title: "Ship notes",
      companion: "x".repeat(5000),
      tags: [],
    });
    const overTelegram = over.find((row) => row.platform === "telegram");
    expect(overTelegram?.overLimit).toBe(true);
    expect(overTelegram?.button).toBe("Copy");
  });

  test("[REQ-WAHELP-001] WhatsApp row shows N, Copy, and wa.me Share", () => {
    const rows = previewRows({
      collection: "posts",
      slug: "ship-notes",
      title: "Ship notes",
      companion: "Hook line",
      tags: ["linux", "#til"],
    });
    const announcement = communityAnnouncement({
      title: "Ship notes",
      companion: "Hook line",
      canonical: "https://blog.abindran.com/posts/ship-notes/",
      tags: ["linux", "#til"],
    });
    const whatsapp = rows.find((row) => row.platform === "whatsapp");
    expect(whatsapp?.button).toBe("Copy");
    expect(whatsapp?.countLabel).toBe(String(codePoints(announcement)));
    expect(whatsapp?.countLabel).not.toContain("/");
    expect(whatsapp?.overLimit).toBe(false);
    expect(whatsapp?.shareUrl).toBe(whatsappShareUrl(announcement));
    expect(whatsapp?.shareUrl?.startsWith("https://wa.me/?text=")).toBe(true);

    const medium = rows.find((row) => row.platform === "medium");
    const linkedin = rows.find((row) => row.platform === "linkedin");
    const reddit = rows.find((row) => row.platform === "reddit");
    expect(medium?.shareUrl).toBeUndefined();
    expect(linkedin?.shareUrl).toBeUndefined();
    expect(reddit?.shareUrl).toBeUndefined();

    const cms = readRepoFile("apps/blog/public/cms.js");
    expect(cms).toContain('textContent = "Share"');
    expect(cms).toContain("whatsappShareUrl(announcement)");
    expect(cms).not.toMatch(/id: "medium"[\s\S]*?share: true[\s\S]*?id: "x"/);
  });
});
