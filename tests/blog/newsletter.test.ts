import { describe, expect, test, vi } from "vitest";
import { createMailer } from "../../apps/blog/src/lib/mail.ts";
import {
  handleConfirm,
  handleSubscribe,
} from "../../apps/blog/src/lib/newsletter.ts";
import { memoryStore } from "../../apps/blog/src/lib/store.ts";

const now = new Date("2026-12-18T15:04:05Z");

function subscribe(
  body: unknown,
  headers: Record<string, string> = {},
): Request {
  return new Request("https://blog.abindran.com/api/newsletter/subscribe/", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "user-agent": "Mozilla/5.0",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

describe("newsletter", () => {
  test("[REQ-NWS-001] double opt-in confirms once and does not reveal an address", async () => {
    const store = memoryStore();
    const mailer = createMailer({});
    const created = await handleSubscribe({
      request: subscribe({ email: "reader@example.com", company: "" }),
      store,
      mailer,
      closed: false,
      now,
    });
    expect(created.status).toBe(202);
    expect(await created.json()).toEqual({
      message: "Check your email to confirm.",
    });
    expect(mailer.sent).toHaveLength(1);
    expect((await store.subscriber("reader@example.com"))?.status).toBe(
      "pending",
    );
    const token = /token=([^&\s]+)/.exec(mailer.sent[0]?.text ?? "")?.[1] ?? "";
    const confirmed = await handleConfirm({
      request: new Request(
        `https://blog.abindran.com/api/newsletter/confirm/?token=${token}`,
      ),
      store,
      mailer,
      closed: false,
      now,
    });
    expect(confirmed.status).toBe(302);
    expect(confirmed.headers.get("location")).toBe("/newsletter/confirmed/");
    expect((await store.subscriber("reader@example.com"))?.status).toBe(
      "confirmed",
    );
    const honeypot = await handleSubscribe({
      request: subscribe({ email: "reader@example.com", company: "spam" }),
      store,
      mailer,
      closed: false,
      now,
    });
    const duplicate = await handleSubscribe({
      request: subscribe({ email: "reader@example.com", company: "" }),
      store,
      mailer,
      closed: false,
      now,
    });
    const invalid = await handleSubscribe({
      request: subscribe({ email: "not-an-email", company: "" }),
      store,
      mailer,
      closed: false,
      now,
    });
    expect(honeypot.status).toBe(202);
    expect(duplicate.status).toBe(202);
    expect(mailer.sent).toHaveLength(1);
    expect(invalid.status).toBe(400);
    expect(JSON.stringify(await honeypot.json())).not.toContain("subscribed");
    for (let count = mailer.sent.length; count < 5; count += 1) {
      await handleSubscribe({
        request: subscribe({
          email: `other${String(count)}@example.com`,
          company: "",
        }),
        store,
        mailer,
        closed: false,
        now,
      });
    }
    const limited = await handleSubscribe({
      request: subscribe({ email: "sixth@example.com", company: "" }),
      store,
      mailer,
      closed: false,
      now,
    });
    expect(limited.status).toBe(429);
  });

  test("[REQ-NWS-001] a prefetch does not consume the confirmation token", async () => {
    const store = memoryStore();
    const mailer = createMailer({});
    await handleSubscribe({
      request: subscribe({ email: "reader@example.com", company: "" }),
      store,
      mailer,
      closed: false,
      now,
    });
    const token = /token=([^&\s]+)/.exec(mailer.sent[0]?.text ?? "")?.[1] ?? "";
    const prefetch = await handleConfirm({
      request: new Request(
        `https://blog.abindran.com/api/newsletter/confirm/?token=${token}`,
        { headers: { purpose: "prefetch" } },
      ),
      store,
      mailer,
      closed: false,
      now,
    });
    expect(prefetch.status).toBe(302);
    expect(prefetch.headers.get("location")).toBe(
      "/newsletter/confirm-failed/",
    );
    expect(
      await store.token(
        (await import("../../apps/blog/src/lib/store.ts")).hashToken(token),
      ),
    ).not.toBeNull();
    let stderr = "";
    const spy = vi
      .spyOn(process.stderr, "write")
      .mockImplementation((chunk) => {
        stderr += String(chunk);
        return true;
      });
    const failing = createMailer(
      {
        RESEND_API_KEY: "key",
        RESEND_FROM: "news@blog.abindran.com",
        RESEND_AUDIENCE_ID: "aud",
      },
      async (input) => {
        if (String(input).includes("audiences")) {
          return new Response("no", { status: 500 });
        }
        return new Response("{}", { status: 200 });
      },
    );
    const confirmed = await handleConfirm({
      request: new Request(
        `https://blog.abindran.com/api/newsletter/confirm/?token=${token}`,
      ),
      store,
      mailer: failing,
      closed: false,
      now,
    });
    spy.mockRestore();
    expect(confirmed.headers.get("location")).toBe("/newsletter/confirmed/");
    expect(stderr).toContain("newsletter: audience update failed");
    expect(stderr).not.toContain("reader@example.com");
  });
});
