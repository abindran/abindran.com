# Glossary

- **Post**: a long-form blog entry. It has the Post badge in
  the homepage feed and a page under `/posts`.
- **Note**: a short entry, also called a TIL. It has the Note
  badge in the homepage feed and a page under `/notes`.
- **TIL**: another name for a Note. Today I learned.
- **Series**: an ordered group of related entries, such as a
  Linux series. It has the Series badge in the homepage feed
  and a page under `/series`.
- **Tag**: a label that groups Posts, Notes, and Series
  parts that share a topic.
- **Feed**: the homepage list. It is one chronological
  sequence of Posts, Notes, and Series, each with its badge.
- **Intro bio**: the short biography at the top of the
  homepage, above the feed.
- **Cross-post**: the full article published again on another
  platform. Its canonical URL points at `blog.abindran.com`.
- **Companion post**: a social post that points at an entry.
  It is not the full article. Platforms are Dev.to,
  Hashnode, Medium, X (Twitter), LinkedIn, Bluesky,
  Reddit, Telegram, and WhatsApp. Telegram and WhatsApp
  use a community announcement (title, companion hook,
  canonical URL, optional tags) rather than the companion-
  only string.
- **Canonical URL**: the preferred URL of an entry. For a
  cross-post it is the `blog.abindran.com` URL. The field
  name is `canonical_url`.
- **Design token**: a named design value. The owner supplies
  it. Code reads the generated custom property or Tailwind
  key, not a hard-coded value. The groups are `color`,
  `fontFamily`, `spacing`, `radius`, `breakpoint`, and
  `zIndex`.
- **Hybrid SSG**: Astro pages are static by default, and the
  routes that must run on a request use Cloudflare Pages
  Functions or Workers.
- **Live view count**: a count of views stored in Cloudflare
  D1 and shown on the blog. It is first-party.
- **Draft**: an unpublished entry the CMS keeps until the
  author publishes or discards it. It survives a reload,
  including on an iPhone.
- **One-tap publish**: the iOS publish action. One tap
  publishes the current entry. It does not ask for a second
  confirmation step.
- **PWA**: a progressive web app. The CMS workflow must be
  usable that way from mobile Safari on an iPhone.
