# Tasks: Persistent X OAuth 1.0a for distribute

## Source spec

[Spec 005 Persistent X OAuth 1.0a](spec.md),
`REQ-XAUTH-001`, `REQ-XAUTH-002`.
Plan: [plan.md](plan.md).

## Tasks

- [x] T1. `REQ-XAUTH-001`. Implement pure RFC 5849 Web
      Crypto signer in `apps/blog/src/lib/x-oauth.ts`
      (plan I1): `rfc5849Encode`,
      `buildOAuthAuthorizationHeader`, `oauthNonce`.
- [x] T2. `REQ-XAUTH-001`, `REQ-XAUTH-002`. Wire
      four-secret trimmed gate and exported `publishX` in
      `apps/blog/src/lib/distribute.ts` (plan I2): remove
      `AAAAAAAAAAAAAAAAAAAAA` prefix check and Bearer auth
      on X; inject `oauthNonce` / `oauthTimestamp`.
- [x] T3. `REQ-XAUTH-001`, `REQ-XAUTH-002`. Add Gate 9
      tests (plan T1): `tests/blog/x-oauth.test.ts`,
      extend `tests/blog/distribute.test.ts`, and attach
      `@REQ-XAUTH-002` in
      `automation/blog/preview.spec.ts`.
- [ ] T4. `REQ-XAUTH-001`, `REQ-XAUTH-002`. Deliver SDD
      alignment (plan D1): update `002` Distribution X
      auth prose, move Spec / Plan / Tasks / status to
      `SDD/specs/005-x-persistent-auth/`, set feature
      `status` to `Delivered`.
