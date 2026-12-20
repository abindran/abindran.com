import { describe, expect, test } from "vitest";
import {
  buildOAuthAuthorizationHeader,
  rfc5849Encode,
} from "../../apps/blog/src/lib/x-oauth.ts";

const KNOWN_AUTHORIZATION =
  'OAuth oauth_consumer_key="test_consumer_key", oauth_nonce="abcdefghijklmnopqrstuvwxyz", oauth_signature="j2Lbtv7Zrl5OHm0QCLUqFREqouI%3D", oauth_signature_method="HMAC-SHA1", oauth_timestamp="1700000000", oauth_token="test_access_token", oauth_version="1.0"';

const KNOWN_BASE_STRING =
  "POST&https%3A%2F%2Fapi.x.com%2F2%2Ftweets&oauth_consumer_key%3Dtest_consumer_key%26oauth_nonce%3Dabcdefghijklmnopqrstuvwxyz%26oauth_signature_method%3DHMAC-SHA1%26oauth_timestamp%3D1700000000%26oauth_token%3Dtest_access_token%26oauth_version%3D1.0";

const KNOWN_SIGNING_KEY = "test_consumer_secret&test_access_token_secret";

describe("x-oauth", () => {
  test("[REQ-XAUTH-001] RFC 5849 §3.6 encodes reserved characters", () => {
    expect(rfc5849Encode("a*b")).toBe("a%2Ab");
    expect(rfc5849Encode("a b")).toBe("a%20b");
  });

  test("[REQ-XAUTH-001] known-vector signature and Authorization header", async () => {
    const normalized = [
      `oauth_consumer_key=${rfc5849Encode("test_consumer_key")}`,
      `oauth_nonce=${rfc5849Encode("abcdefghijklmnopqrstuvwxyz")}`,
      `oauth_signature_method=${rfc5849Encode("HMAC-SHA1")}`,
      `oauth_timestamp=${rfc5849Encode("1700000000")}`,
      `oauth_token=${rfc5849Encode("test_access_token")}`,
      `oauth_version=${rfc5849Encode("1.0")}`,
    ].join("&");
    const baseString = [
      rfc5849Encode("POST"),
      rfc5849Encode("https://api.x.com/2/tweets"),
      rfc5849Encode(normalized),
    ].join("&");
    const signingKey = `${rfc5849Encode("test_consumer_secret")}&${rfc5849Encode("test_access_token_secret")}`;
    expect(baseString).toBe(KNOWN_BASE_STRING);
    expect(signingKey).toBe(KNOWN_SIGNING_KEY);

    const authorization = await buildOAuthAuthorizationHeader({
      consumerKey: "test_consumer_key",
      consumerSecret: "test_consumer_secret",
      accessToken: "test_access_token",
      accessTokenSecret: "test_access_token_secret",
      method: "POST",
      url: "https://api.x.com/2/tweets",
      oauthNonce: "abcdefghijklmnopqrstuvwxyz",
      oauthTimestamp: "1700000000",
    });
    expect(authorization).toBe(KNOWN_AUTHORIZATION);
    expect(authorization).toContain(
      'oauth_signature="j2Lbtv7Zrl5OHm0QCLUqFREqouI%3D"',
    );
  });
});
