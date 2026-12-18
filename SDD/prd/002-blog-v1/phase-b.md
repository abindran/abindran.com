# Phase B requirements

This file holds deferred requirement headings and traceability
rows while Wave A is open. It is not a second spec. Wave B
moves these blocks back into `spec.md` and deletes this file.

### REQ-READ-008

Phase B.

WHEN a body includes a Sandpack or Godbolt sandbox, the
system shall load that runtime only after a later scroll
into view or an activation of `Load sandbox`.

- Given `tests/fixtures/blog-phase-b/posts/sandbox-post.mdx`
  with both sandboxes above the fold
- When the page's load event finishes
- Then the HTML has a `Load sandbox` button and no request
  URL contains `sandpack` or `godbolt`

- Given that page
- When the reader activates `Load sandbox` or scrolls while
  the placeholder is in view
- Then that sandbox's runtime loads and the control is
  usable

### REQ-XPOST-001

Phase B.

WHILE an entry is open in the CMS, the system shall show
the seven platform previews with counts, limits, and the
`blog.abindran.com` canonical URL.

- Given a post draft and a companion of 40 code points
- When the owner opens the preview drawer on desktop and on
  the iPhone viewport
- Then each of the seven platforms is visible, X shows
  `40/280` and the button `Post`, Medium shows `Copy`, and
  every row shows the canonical URL

### REQ-XPOST-002

Phase B.

WHEN the owner triggers an article cross-post, the system
shall send the full markdown and the rebuilt canonical URL
for that platform only. IF the platform is Medium or the
Dev.to or Hashnode secret is missing or the call fails,
THEN the system shall return copy-ready text and shall not
post anywhere else.

- Given `DEVTO_API_KEY` and a published post
- When the owner activates Dev.to
- Then the outbound article `canonical_url` equals
  `https://blog.abindran.com/posts/<slug>/` and Hashnode is
  not called

- Given no Dev.to secret
- When the owner activates Dev.to
- Then the response is 200 `mode` `copy` and no request
  leaves the process

### REQ-XPOST-003

Phase B.

WHEN the owner triggers X, LinkedIn, Bluesky, or Reddit,
the system shall publish or copy that companion
independently. A failed or unconfigured platform returns
copy-ready text and does not change a platform that
succeeded.

- Given Bluesky secrets, no X secret, and both triggers
- When both requests finish
- Then Bluesky is `published` or a tested fake success, X
  is `copy`, and each row shows its own result

- Given a Bluesky remote failure
- When the owner triggers Bluesky
- Then the response is 200 `status` `fallback` and includes
  the companion text and the canonical URL

## Traceability rows

| `REQ-READ-008` | `tests/blog/sandbox.test.ts` | `automation/blog/sandbox.spec.ts` |
| `REQ-XPOST-001` | `tests/blog/preview.test.ts` | `automation/blog/preview.spec.ts` |
| `REQ-XPOST-002` | `tests/blog/distribute.test.ts` | `automation/blog/preview.spec.ts` |
| `REQ-XPOST-003` | `tests/blog/distribute.test.ts` | `automation/blog/preview.spec.ts` |
