const UNRESERVED = new Set(
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~",
);

const NONCE_ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

/**
 * RFC 5849 §3.6 percent-encoding for OAuth 1.0a.
 *
 * @param value - Raw string to encode.
 * @returns Percent-encoded UTF-8 with uppercase hex.
 */
export function rfc5849Encode(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let out = "";
  for (const byte of bytes) {
    const ch = String.fromCharCode(byte);
    if (UNRESERVED.has(ch)) {
      out += ch;
    } else {
      out += `%${byte.toString(16).toUpperCase().padStart(2, "0")}`;
    }
  }
  return out;
}

/**
 * Inputs for an OAuth 1.0a User Context `Authorization` header.
 */
export interface OAuthAuthorizationInput {
  readonly consumerKey: string;
  readonly consumerSecret: string;
  readonly accessToken: string;
  readonly accessTokenSecret: string;
  readonly method: string;
  readonly url: string;
  readonly oauthNonce: string;
  readonly oauthTimestamp: string;
}

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

/**
 * Builds the OAuth 1.0a User Context `Authorization` header value.
 *
 * @param input - Trimmed secrets, method, URL, nonce, and timestamp.
 * @returns Header value starting with `OAuth `.
 */
export async function buildOAuthAuthorizationHeader(
  input: OAuthAuthorizationInput,
): Promise<string> {
  const params: (readonly [string, string])[] = [
    ["oauth_consumer_key", input.consumerKey],
    ["oauth_nonce", input.oauthNonce],
    ["oauth_signature_method", "HMAC-SHA1"],
    ["oauth_timestamp", input.oauthTimestamp],
    ["oauth_token", input.accessToken],
    ["oauth_version", "1.0"],
  ];
  params.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const normalized = params
    .map(([key, value]) => `${rfc5849Encode(key)}=${rfc5849Encode(value)}`)
    .join("&");
  const baseString = [
    rfc5849Encode(input.method.toUpperCase()),
    rfc5849Encode(input.url),
    rfc5849Encode(normalized),
  ].join("&");
  const signingKey = `${rfc5849Encode(input.consumerSecret)}&${rfc5849Encode(input.accessTokenSecret)}`;
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(signingKey),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"],
  );
  const digest = await crypto.subtle.sign(
    "HMAC",
    cryptoKey,
    new TextEncoder().encode(baseString),
  );
  const oauthSignature = toBase64(digest);
  const headerParams: (readonly [string, string])[] = [
    ...params,
    ["oauth_signature", oauthSignature],
  ];
  headerParams.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const pairs = headerParams.map(
    ([key, value]) => `${rfc5849Encode(key)}="${rfc5849Encode(value)}"`,
  );
  return `OAuth ${pairs.join(", ")}`;
}

/**
 * Generates a production OAuth nonce (≥16 alphanumeric).
 *
 * @returns A nonce drawn from `crypto.getRandomValues`.
 */
export function oauthNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let out = "";
  for (const byte of bytes) {
    const index = byte % NONCE_ALPHABET.length;
    out += NONCE_ALPHABET.charAt(index);
  }
  return out;
}
