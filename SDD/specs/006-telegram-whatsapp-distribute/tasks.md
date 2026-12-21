# Tasks: Telegram distribute and WhatsApp Community helper

## Source spec

[Spec 006 Telegram distribute and WhatsApp Community
helper](spec.md), `REQ-TELE-001`, `REQ-TELE-002`,
`REQ-WAHELP-001`. Plan: [plan.md](plan.md).

## Tasks

- [x] T1. `REQ-TELE-001`, `REQ-WAHELP-001`. Create pure
      announcement and URL helpers in
      `apps/blog/src/lib/community-announce.ts` (plan I1):
      `communityAnnouncement`, `whatsappShareUrl`,
      `telegramMessageUrl`.
- [x] T2. `REQ-TELE-001`, `REQ-TELE-002`, `REQ-WAHELP-001`.
      Wire Telegram and WhatsApp into
      `apps/blog/src/lib/distribute.ts` (plan I2): append
      platform ids, secrets, configured gate,
      `publishTelegram`, announcement `text` /
      `over_limit`, WhatsApp copy-only path.
- [x] T3. `REQ-TELE-001`, `REQ-TELE-002`, `REQ-WAHELP-001`.
      Update CMS preview drawer chrome (plan I3):
      `apps/blog/public/cms.js`,
      `apps/blog/src/cms/preview-rows.ts`,
      `apps/blog/src/cms/previews.tsx`.
- [x] T4. `REQ-TELE-001`, `REQ-TELE-002`, `REQ-WAHELP-001`.
      Add Gate 9 tests (plan T1):
      `tests/blog/community-announce.test.ts`, extend
      `tests/blog/distribute.test.ts` and
      `tests/blog/preview.test.ts`, and attach
      `@REQ-TELE-002` / `@REQ-WAHELP-001` in
      `automation/blog/preview.spec.ts`.
- [x] T5. `REQ-TELE-001`, `REQ-TELE-002`, `REQ-WAHELP-001`.
      Deliver SDD alignment (plan D1): update `002`
      Distribution / glossary / tech-stack lists, move
      Spec / Plan / Tasks / status to
      `SDD/specs/006-telegram-whatsapp-distribute/`, set
      feature `status` to `Delivered`.
