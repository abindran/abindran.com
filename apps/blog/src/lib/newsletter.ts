import { confirmationMail, type Mailer } from "./mail.ts";
import {
  clientIp,
  createToken,
  hashToken,
  isPrefetch,
  rateKey,
  stamp,
  windowStart,
  type Store,
} from "./store.ts";

const EMAIL = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
const TOKEN = /^[A-Za-z0-9_-]{43}$/;

/**
 * Inputs for a newsletter request.
 */
export interface NewsletterRequest {
  readonly request: Request;
  readonly store: Store;
  readonly mailer: Mailer;
  readonly closed: boolean;
  readonly now?: Date;
}

const CHECK = "Check your email to confirm.";
const INVALID = "Enter a valid email address.";
const LATER = "Try again later.";
const FAILED = "The signup could not be sent. Try again later.";

function json(status: number, message: string): Response {
  return new Response(JSON.stringify({ message }), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });
}

function redirect(status: number, path: string): Response {
  return new Response(null, {
    status,
    headers: { location: path, "cache-control": "no-store" },
  });
}

function result(
  form: boolean,
  status: number,
  message: string,
  path: string,
): Response {
  return form ? redirect(303, path) : json(status, message);
}

/**
 * Handles `POST /api/newsletter/subscribe/`.
 *
 * @param input - The request, store, and mailer.
 * @returns The HTTP response.
 */
export async function handleSubscribe(
  input: NewsletterRequest,
): Promise<Response> {
  const now = input.now ?? new Date();
  const type =
    (input.request.headers.get("content-type") ?? "")
      .split(";")[0]
      ?.trim()
      .toLowerCase() ?? "";
  const form =
    type === "application/x-www-form-urlencoded" ||
    type === "multipart/form-data";
  if (type !== "application/json" && !form) {
    return json(400, FAILED);
  }
  let email = "";
  let company = "";
  if (form) {
    const body = await input.request.formData();
    email = String(body.get("email") ?? "");
    company = String(body.get("company") ?? "");
  } else {
    let parsed: unknown;
    try {
      parsed = (await input.request.json()) as unknown;
    } catch {
      return json(400, FAILED);
    }
    if (
      parsed === null ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      return json(400, FAILED);
    }
    const record = parsed as Record<string, unknown>;
    email = typeof record["email"] === "string" ? record["email"] : "";
    company = typeof record["company"] === "string" ? record["company"] : "";
  }
  const address = email.trim().toLowerCase();
  if (input.closed) {
    return result(form, 502, FAILED, "/newsletter/try-later/");
  }
  const ip = clientIp(input.request.headers);
  const agent = input.request.headers.get("user-agent") ?? "";
  const hour = await input.store.allow(
    "newsletter-hour",
    rateKey([ip, agent]),
    windowStart("newsletter-hour", now),
    5,
    now,
  );
  const day = await input.store.allow(
    "newsletter-email-day",
    rateKey([address]),
    windowStart("newsletter-email-day", now),
    3,
    now,
  );
  if (!hour || !day) {
    return result(form, 429, LATER, "/newsletter/try-later/");
  }
  if (company.trim() !== "") {
    return result(form, 202, CHECK, "/newsletter/check-email/");
  }
  if (address.length > 254 || !EMAIL.test(address)) {
    return result(form, 400, INVALID, "/newsletter/rejected/");
  }
  const existing = await input.store.subscriber(address);
  if (existing?.status === "confirmed") {
    return result(form, 202, CHECK, "/newsletter/check-email/");
  }
  if (
    existing?.status === "pending" &&
    (await input.store.hasFreshToken(address, stamp(now)))
  ) {
    return result(form, 202, CHECK, "/newsletter/check-email/");
  }
  const token = createToken();
  const createdAt = existing?.createdAt ?? stamp(now);
  await input.store.saveSubscriber(address, {
    status: "pending",
    createdAt,
    confirmedAt: null,
  });
  const hash = hashToken(token);
  await input.store.saveToken(hash, {
    email: address,
    expiresAt: stamp(new Date(now.getTime() + 48 * 60 * 60 * 1000)),
  });
  const sent = await input.mailer.send(confirmationMail(address, token));
  if (!sent) {
    await input.store.deleteToken(hash);
    return result(form, 502, FAILED, "/newsletter/try-later/");
  }
  return result(form, 202, CHECK, "/newsletter/check-email/");
}

/**
 * Handles `GET /api/newsletter/confirm/`.
 *
 * @param input - The request, store, and mailer.
 * @returns The redirect response.
 */
export async function handleConfirm(
  input: NewsletterRequest,
): Promise<Response> {
  const now = input.now ?? new Date();
  const token = new URL(input.request.url).searchParams.get("token") ?? "";
  if (isPrefetch(input.request.headers)) {
    return redirect(302, "/newsletter/confirm-failed/");
  }
  if (!TOKEN.test(token)) {
    return redirect(302, "/newsletter/confirm-failed/");
  }
  const row = await input.store.token(hashToken(token));
  if (row === null || row.expiresAt <= stamp(now)) {
    return redirect(302, "/newsletter/confirm-failed/");
  }
  const existing = await input.store.subscriber(row.email);
  await input.store.saveSubscriber(row.email, {
    status: "confirmed",
    createdAt: existing?.createdAt ?? stamp(now),
    confirmedAt: stamp(now),
  });
  await input.store.deleteToken(hashToken(token));
  await input.mailer.addAudience(row.email);
  return redirect(302, "/newsletter/confirmed/");
}
