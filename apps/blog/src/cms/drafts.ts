/**
 * A browser draft of one CMS entry.
 */
export interface DraftRecord {
  readonly id: string;
  readonly collection: string;
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly body: string;
  readonly tags: string;
  readonly updatedAt: string;
  readonly role?: string;
  readonly email?: string;
  readonly sameAs?: string;
  readonly links?: string;
  readonly order?: number | null;
}

/**
 * Draft fields for Profile and Projects companion routes.
 */
export type MainDraftRecord = DraftRecord & {
  readonly collection: "profile" | "projects";
  readonly role: string;
  readonly email: string;
  readonly sameAs: string;
  readonly links: string;
  readonly order: number | null;
};

/**
 * Storage ports for IndexedDB and localStorage.
 */
export interface DraftPorts {
  idbGet(id: string): Promise<DraftRecord | null>;
  idbSet(record: DraftRecord): Promise<void>;
  idbDelete(id: string): Promise<void>;
  localGet(key: string): string | null;
  localSet(key: string, value: string): void;
  localDelete(key: string): void;
}

const INDEX = "abindran-cms-draft-index";

function key(id: string): string {
  return `abindran-cms-draft:${id}`;
}

function remember(ports: DraftPorts, id: string): void {
  const raw = ports.localGet(INDEX);
  const ids = raw === null ? [] : (JSON.parse(raw) as string[]);
  if (!ids.includes(id)) {
    ports.localSet(INDEX, JSON.stringify([...ids, id]));
  }
}

function forget(ports: DraftPorts, id: string): void {
  const raw = ports.localGet(INDEX);
  const ids = raw === null ? [] : (JSON.parse(raw) as string[]);
  ports.localSet(INDEX, JSON.stringify(ids.filter((item) => item !== id)));
}

/**
 * Saves a draft to IndexedDB and then localStorage.
 *
 * @param record - The draft.
 * @param ports - The storage ports.
 * @returns `saved`, `local` when only localStorage worked, or `failed`.
 */
export async function saveDraft(
  record: DraftRecord,
  ports: DraftPorts,
): Promise<"saved" | "local" | "failed"> {
  let indexed = true;
  try {
    await ports.idbSet(record);
  } catch {
    indexed = false;
  }
  try {
    ports.localSet(key(record.id), JSON.stringify(record));
    remember(ports, record.id);
  } catch {
    return indexed ? "saved" : "failed";
  }
  return indexed ? "saved" : "local";
}

/**
 * Loads a draft, preferring IndexedDB.
 *
 * @param id - The draft id.
 * @param ports - The storage ports.
 * @returns The draft, or `null` when neither store has it.
 */
export async function loadDraft(
  id: string,
  ports: DraftPorts,
): Promise<DraftRecord | null> {
  try {
    const stored = await ports.idbGet(id);
    if (stored !== null) {
      return stored;
    }
  } catch {
    void id;
  }
  const raw = ports.localGet(key(id));
  if (raw === null) {
    return null;
  }
  return JSON.parse(raw) as DraftRecord;
}

/**
 * Deletes both copies of a draft.
 *
 * @param id - The draft id.
 * @param ports - The storage ports.
 */
export async function discardDraft(
  id: string,
  ports: DraftPorts,
): Promise<void> {
  try {
    await ports.idbDelete(id);
  } catch {
    void id;
  }
  ports.localDelete(key(id));
  forget(ports, id);
}

/**
 * Whether a browser draft should replace the saved entry on restore.
 *
 * @param draftUpdatedAt - ISO timestamp from the browser draft.
 * @param savedUpdatedAt - Saved entry `Updated` value when present.
 * @returns `true` when there is no saved stamp, or the draft is newer.
 */
export function isBrowserDraftNewer(
  draftUpdatedAt: string,
  savedUpdatedAt: string | null | undefined,
): boolean {
  if (
    savedUpdatedAt === null ||
    savedUpdatedAt === undefined ||
    savedUpdatedAt === ""
  ) {
    return true;
  }
  const draftMs = Date.parse(draftUpdatedAt);
  const savedMs = Date.parse(savedUpdatedAt);
  if (Number.isNaN(draftMs) || Number.isNaN(savedMs)) {
    return true;
  }
  return draftMs > savedMs;
}
