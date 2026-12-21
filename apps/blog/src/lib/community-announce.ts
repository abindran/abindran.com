/**
 * Inputs for the community announcement string.
 */
export interface CommunityAnnouncementInput {
  readonly title: string;
  readonly companion: string;
  readonly canonical: string;
  readonly tags: readonly string[];
}

/**
 * Builds the community announcement for Telegram and WhatsApp.
 *
 * @param input - Title, companion, canonical URL, and tags.
 * @returns The multiline announcement string.
 */
export function communityAnnouncement(
  input: CommunityAnnouncementInput,
): string {
  const tokens: string[] = [];
  for (const tag of input.tags) {
    let slug = tag.trim();
    if (slug === "") {
      continue;
    }
    if (slug.startsWith("#")) {
      slug = slug.slice(1);
    }
    if (slug === "") {
      continue;
    }
    tokens.push(`#${slug}`);
  }
  const base = `${input.title}\n\n${input.companion}\n\n${input.canonical}`;
  if (tokens.length === 0) {
    return base;
  }
  return `${base}\n\n${tokens.join(" ")}`;
}

/**
 * Builds the WhatsApp Share URL for an announcement.
 *
 * @param announcement - The community announcement text.
 * @returns The `wa.me` Share URL.
 */
export function whatsappShareUrl(announcement: string): string {
  return `https://wa.me/?text=${encodeURIComponent(announcement)}`;
}

function isPositiveInteger(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    Number.isInteger(value) &&
    value > 0
  );
}

function isFiniteInteger(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    Number.isInteger(value)
  );
}

/**
 * Builds the Telegram success URL from a Bot API result.
 *
 * @param result - The Bot API `result` object from `sendMessage`.
 * @param chatId - The trimmed `TELEGRAM_CHAT_ID` string.
 * @returns A non-empty message or chat deep-link URL.
 */
export function telegramMessageUrl(result: unknown, chatId: string): string {
  if (result !== null && typeof result === "object" && !Array.isArray(result)) {
    const record = result as Record<string, unknown>;
    const messageId = record["message_id"];
    const chat = record["chat"];
    if (
      isPositiveInteger(messageId) &&
      chat !== null &&
      typeof chat === "object" &&
      !Array.isArray(chat)
    ) {
      const chatRecord = chat as Record<string, unknown>;
      const username = chatRecord["username"];
      if (typeof username === "string") {
        let user = username.trim();
        if (user.startsWith("@")) {
          user = user.slice(1);
        }
        if (user !== "") {
          return `https://t.me/${user}/${String(messageId)}`;
        }
      }
      const chatNumericId = chatRecord["id"];
      if (isFiniteInteger(chatNumericId)) {
        const idStr = String(chatNumericId);
        if (/^-100\d+$/.test(idStr)) {
          return `https://t.me/c/${idStr.slice(4)}/${String(messageId)}`;
        }
      }
    }
  }

  const chat = chatId.trim();
  if (chat.startsWith("@")) {
    return `https://t.me/${chat.slice(1)}`;
  }
  if (/^-100\d+$/.test(chat)) {
    return `https://t.me/c/${chat.slice(4)}`;
  }
  if (/^[A-Za-z][A-Za-z0-9_]{3,}$/.test(chat)) {
    return `https://t.me/${chat}`;
  }
  return "https://t.me/";
}
