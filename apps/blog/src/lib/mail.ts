/**
 * One confirmation message.
 */
export interface OutboundMail {
  readonly to: string;
  readonly subject: string;
  readonly text: string;
}

/**
 * Sends confirmation mail and audience updates.
 */
export interface Mailer {
  send(mail: OutboundMail): Promise<boolean>;
  addAudience(email: string): Promise<boolean>;
  readonly sent: readonly OutboundMail[];
  readonly audience: readonly string[];
}

interface MailEnv {
  readonly RESEND_API_KEY?: string;
  readonly RESEND_FROM?: string;
  readonly RESEND_AUDIENCE_ID?: string;
}

/**
 * Whether Resend is fully configured.
 *
 * @param env - The process environment.
 * @returns `true` when the key, from address, and audience id are set.
 */
export function resendConfigured(env: MailEnv): boolean {
  return (
    (env.RESEND_API_KEY ?? "") !== "" &&
    (env.RESEND_FROM ?? "") !== "" &&
    (env.RESEND_AUDIENCE_ID ?? "") !== ""
  );
}

/**
 * Builds the confirmation message.
 *
 * @param to - The subscriber address.
 * @param token - The raw confirmation token.
 * @returns The mail the sink or Resend receives.
 */
export function confirmationMail(to: string, token: string): OutboundMail {
  return {
    to,
    subject: "Confirm your subscription",
    text: [
      "Confirm your subscription to blog.abindran.com.",
      "",
      `https://blog.abindran.com/api/newsletter/confirm/?token=${token}`,
      "",
      "If you did not ask for this, ignore this email.",
    ].join("\n"),
  };
}

/**
 * Creates a mailer. An empty Resend setting selects the in-memory sink.
 *
 * @param env - The process environment.
 * @param fetchImpl - The fetch implementation. Defaults to the global fetch.
 * @returns The mailer.
 */
export function createMailer(
  env: MailEnv,
  fetchImpl: typeof fetch = fetch,
): Mailer {
  const sent: OutboundMail[] = [];
  const audience: string[] = [];
  if (!resendConfigured(env)) {
    return {
      sent,
      audience,
      async send(mail) {
        sent.push(mail);
        return true;
      },
      async addAudience(email) {
        audience.push(email);
        return true;
      },
    };
  }
  const key = env.RESEND_API_KEY ?? "";
  const from = env.RESEND_FROM ?? "";
  const audienceId = env.RESEND_AUDIENCE_ID ?? "";
  return {
    sent,
    audience,
    async send(mail) {
      const response = await fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          authorization: `Bearer ${key}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: mail.to,
          subject: mail.subject,
          text: mail.text,
        }),
      });
      if (!response.ok) {
        return false;
      }
      sent.push(mail);
      return true;
    },
    async addAudience(email) {
      const response = await fetchImpl(
        `https://api.resend.com/audiences/${audienceId}/contacts`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${key}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({ email }),
        },
      );
      if (!response.ok) {
        process.stderr.write("newsletter: audience update failed\n");
        return false;
      }
      audience.push(email);
      return true;
    },
  };
}
