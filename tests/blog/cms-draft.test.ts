import { describe, expect, test } from "vitest";
import {
  discardDraft,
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
});
