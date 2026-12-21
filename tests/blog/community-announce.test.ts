import { runInNewContext } from "node:vm";
import { describe, expect, test } from "vitest";
import {
  communityAnnouncement,
  telegramMessageUrl,
  whatsappShareUrl,
} from "../../apps/blog/src/lib/community-announce.ts";
import { readRepoFile } from "../helpers.ts";

const canonical = "https://blog.abindran.com/posts/ship-notes/";

describe("community announcement", () => {
  test("[REQ-TELE-001] [REQ-WAHELP-001] builds Spec announcement with tags", () => {
    expect(
      communityAnnouncement({
        title: "Ship notes",
        companion: "Hook line",
        canonical,
        tags: ["linux", "#til"],
      }),
    ).toBe(
      "Ship notes\n\nHook line\n\nhttps://blog.abindran.com/posts/ship-notes/\n\n#linux #til",
    );
  });

  test("[REQ-TELE-001] [REQ-WAHELP-001] omits tags block when empty or bare hash", () => {
    expect(
      communityAnnouncement({
        title: "Ship notes",
        companion: "Hook",
        canonical,
        tags: ["#", "# ", "", "   "],
      }),
    ).toBe("Ship notes\n\nHook\n\nhttps://blog.abindran.com/posts/ship-notes/");
    expect(
      communityAnnouncement({
        title: "Ship notes",
        companion: "",
        canonical,
        tags: [],
      }),
    ).toBe("Ship notes\n\n\n\nhttps://blog.abindran.com/posts/ship-notes/");
  });

  test("[REQ-TELE-001] [REQ-WAHELP-001] does not double leading hash on tags", () => {
    expect(
      communityAnnouncement({
        title: "T",
        companion: "C",
        canonical,
        tags: ["#linux", "til"],
      }),
    ).toBe(
      "T\n\nC\n\nhttps://blog.abindran.com/posts/ship-notes/\n\n#linux #til",
    );
  });

  test("[REQ-WAHELP-001] Share URL uses wa.me and encodeURIComponent", () => {
    const announcement =
      "Ship notes\n\nHook line\n\nhttps://blog.abindran.com/posts/ship-notes/\n\n#linux #til";
    expect(whatsappShareUrl(announcement)).toBe(
      `https://wa.me/?text=${encodeURIComponent(announcement)}`,
    );
  });

  test("[REQ-TELE-001] success URL prefers username and message_id", () => {
    expect(
      telegramMessageUrl(
        {
          message_id: 42,
          chat: { username: "abindran_channel" },
        },
        "@fallback",
      ),
    ).toBe("https://t.me/abindran_channel/42");
  });

  test("[REQ-TELE-001] success URL uses private chat id form", () => {
    expect(
      telegramMessageUrl(
        {
          message_id: 7,
          chat: { id: -1001234567890 },
        },
        "-100999",
      ),
    ).toBe("https://t.me/c/1234567890/7");
  });

  test("[REQ-TELE-001] success URL falls back to trimmed chat id", () => {
    expect(telegramMessageUrl({ message_id: 1 }, "@mychannel")).toBe(
      "https://t.me/mychannel",
    );
    expect(telegramMessageUrl({}, "-1001234567890")).toBe(
      "https://t.me/c/1234567890",
    );
    expect(telegramMessageUrl({}, "abindran_channel")).toBe(
      "https://t.me/abindran_channel",
    );
    expect(telegramMessageUrl({}, "12345")).toBe("https://t.me/");
  });

  test("[REQ-TELE-001] success URL rejects float ids and empty @ username", () => {
    expect(
      telegramMessageUrl(
        {
          message_id: 42.5,
          chat: { username: "abindran_channel" },
        },
        "@mychannel",
      ),
    ).toBe("https://t.me/mychannel");
    expect(
      telegramMessageUrl(
        {
          message_id: 7,
          chat: { id: -1001234567890.5 },
        },
        "@mychannel",
      ),
    ).toBe("https://t.me/mychannel");
    expect(
      telegramMessageUrl(
        {
          message_id: 9,
          chat: { username: "@" },
        },
        "-1001234567890",
      ),
    ).toBe("https://t.me/c/1234567890");
  });

  test("[REQ-TELE-001] [REQ-WAHELP-001] cms.js announcement helper matches fixtures", () => {
    const cms = readRepoFile("apps/blog/public/cms.js");
    expect(cms).toContain("function communityAnnouncement(");
    expect(cms).toContain("function whatsappShareUrl(");
    expect(cms).toContain("https://wa.me/?text=");
    expect(cms).toContain('kind: "announcement"');
    expect(cms).toContain('id: "telegram"');
    expect(cms).toContain('id: "whatsapp"');
    expect(cms).toContain("share: true");

    const helperStart = cms.indexOf("function communityAnnouncement(");
    const helperEnd = cms.indexOf("function companionWithCanonical(");
    expect(helperStart).toBeGreaterThan(-1);
    expect(helperEnd).toBeGreaterThan(helperStart);
    const helpers = cms.slice(helperStart, helperEnd);
    const cmsHelpers = runInNewContext(
      `${helpers}; ({ communityAnnouncement, whatsappShareUrl })`,
    ) as {
      communityAnnouncement: (
        title: string,
        companion: string,
        canonicalUrl: string,
        tags: readonly string[],
      ) => string;
      whatsappShareUrl: (announcement: string) => string;
    };
    const announcement = cmsHelpers.communityAnnouncement(
      "Ship notes",
      "Hook line",
      canonical,
      ["linux", "#til"],
    );
    expect(announcement).toBe(
      "Ship notes\n\nHook line\n\nhttps://blog.abindran.com/posts/ship-notes/\n\n#linux #til",
    );
    expect(
      cmsHelpers.communityAnnouncement("T", "C", canonical, ["#", "# "]),
    ).toBe("T\n\nC\n\nhttps://blog.abindran.com/posts/ship-notes/");
    expect(cmsHelpers.whatsappShareUrl(announcement)).toBe(
      `https://wa.me/?text=${encodeURIComponent(announcement)}`,
    );
  });
});
