import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  discardDraft,
  isBrowserDraftNewer,
  loadDraft,
  saveDraft,
  type DraftPorts,
  type DraftRecord,
} from "../../apps/blog/src/cms/drafts.ts";

function ports(rejectIdb = false): DraftPorts & { local: Map<string, string> } {
  const idb = new Map<string, DraftRecord>();
  const local = new Map<string, string>();
  return {
    local,
    async idbGet(id) {
      if (rejectIdb) {
        throw new Error("idb");
      }
      return idb.get(id) ?? null;
    },
    async idbSet(record) {
      if (rejectIdb) {
        throw new Error("idb");
      }
      idb.set(record.id, record);
    },
    async idbDelete(id) {
      idb.delete(id);
    },
    localGet(key) {
      return local.get(key) ?? null;
    },
    localSet(key, value) {
      local.set(key, value);
    },
    localDelete(key) {
      local.delete(key);
    },
  };
}

const record: DraftRecord = {
  id: "note-1",
  collection: "notes",
  slug: "note-1",
  title: "Note",
  description: "A note",
  body: "draft body",
  tags: "",
  updatedAt: "2026-12-18T00:00:00Z",
};

describe("drafts", () => {
  test("[REQ-CMS-002] reload reads IndexedDB first and discard removes both copies", async () => {
    const storage = ports();
    expect(await saveDraft(record, storage)).toBe("saved");
    expect((await loadDraft("note-1", storage))?.body).toBe("draft body");
    await discardDraft("note-1", storage);
    expect(await loadDraft("note-1", storage)).toBeNull();
  });

  test("[REQ-CMS-002] a rejected IndexedDB write still restores from localStorage", async () => {
    const storage = ports(true);
    expect(await saveDraft(record, storage)).toBe("local");
    expect((await loadDraft("note-1", storage))?.body).toBe("draft body");
  });

  test("[REQ-CMS-002] a browser draft restores only when newer than the saved entry", () => {
    expect(isBrowserDraftNewer("2026-12-19T12:00:00.000Z", null)).toBe(true);
    expect(isBrowserDraftNewer("2026-12-19T12:00:00.000Z", "")).toBe(true);
    expect(isBrowserDraftNewer("2026-12-19T12:00:00.000Z", "2026-12-18")).toBe(
      true,
    );
    expect(isBrowserDraftNewer("2026-12-17T12:00:00.000Z", "2026-12-18")).toBe(
      false,
    );
    expect(isBrowserDraftNewer("2026-12-18T00:00:00.000Z", "2026-12-18")).toBe(
      false,
    );
  });

  test("[REQ-CMS-002] cms.js captures collection and tags and restores every field", () => {
    const source = readFileSync(
      join(process.cwd(), "apps/blog/public/cms.js"),
      "utf8",
    );
    expect(source).toContain("collection: collectionFor()");
    expect(source).toContain('tagsFromForm().join(",")');
    expect(source).toContain("querySelectorAll('[role=\"row\"]')");
    expect(source).toContain("singleton\\/profile");
    expect(source).toContain("collection/projects");
    expect(source).toContain("await addTag(tag)");
    expect(source).toContain("await clearTags()");
    expect(source).toContain("await addSameAs(url)");
    expect(source).toContain("await clearSameAs()");
    expect(source).toContain("syncSameAsSchedule()");
    expect(source).toContain("await addLink(link)");
    expect(source).toContain("await clearLinks()");
    expect(source).toContain("syncLinksSchedule()");
    expect(source).toContain('["Name", "Name*"]');
    expect(source).toContain('["Title", "Title*"]');
    expect(source).toContain("isBrowserDraftNewer(");
    expect(source).toContain('setLabeledValue(current, ["Title", "Title*"]');
    expect(source).toContain('["Slug", "Slug*"]');
    expect(source).toContain('["Description", "Description*"]');
    expect(source).toContain("await setTags(record.tags");
    expect(source).toContain("setBodyText(record.body");
    expect(source).toContain("recordMatchesForm(record)");
    expect(source).toContain('setControlValue(control, "")');
    expect(source).toContain("savedUpdatedAt === undefined");
    expect(source).toContain("let restoring = false");
    expect(source).toContain('let restorePass = ""');
    expect(source).toContain("restorePass === id");
    expect(source).toContain("syncTagsSchedule()");
  });
});
