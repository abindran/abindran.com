---
status: Draft
---

# Status

File: `SDD/specs/002-blog/status.md`.

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: PRD

No spec, plan, or tasks. Those gates have not started. This PRD may
be approved while feature 001 is still open. Implementation waits
until feature 001 is `Delivered` and this PRD is approved. The owner
command is `Approved 002 PRD`. No approval exists. Squash-merging a
pull request is not approval.

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |

No approvals.

## Inputs

| Date | Owner's words |
| --- | --- |
| 2026-12-03 | "This repo (abindran/abindran.com, currently only a README on main) will hold a simple personal blog built with Astro, served at the owner's domain abindran.com (registered at Namecheap)." |
| 2026-12-03 | "a simple, fast, static Astro blog for one author (Shankaranaarayanan / GitHub abindran, a web developer working with React, Ember and Java), posts in Markdown/MDX, deployed to abindran.com" |
| 2026-12-09 | "the owner squash-merged PR #1 into main himself (sha e531769). That is NOT a PRD approval; both PRDs stay Draft." |
| 2026-12-10 00:35 UTC (06:05 IST) | "Cloudflare Pages" |

## Findings

### Round 1 (2026-12-03)

Should-fix: `SDD/prd/002-blog/prd.md:37` (REQ-BLOG-001) requires a static site built with Astro at the pinned version. The scenario at `SDD/prd/002-blog/prd.md:50` accepts any static output. A build that does not use Astro meets the scenario.

Should-fix: `SDD/prd/002-blog/prd.md:39` (REQ-BLOG-002) and the scenario at `SDD/prd/002-blog/prd.md:56` require a reader to find that the only author is Shankaranaarayanan. No requirement states where that name is shown. `SDD/prd/002-blog/prd.md:91` leaves the About page undecided, including neither an About page nor a portfolio page.

Nit: `SDD/prd/002-blog/prd.md:11` calls the blog fast. Goals, non-goals, and requirements state no speed outcome.

Nit: `SDD/prd/002-blog/prd.md:31` places tests in the same non-goal as tool pins, lint, and CI. Feature 001 owns the runner. Each `REQ-BLOG` ID still needs its own test under `SDD/_shared/traceability.md:6`.

Verdict: Changes needed

### Round 2 (2026-12-03)

Blocker: `SDD/prd/002-blog/prd.md:35` allows this PRD to be approved before feature 001 is `Delivered` and forbids implementing the blog until feature 001 is `Delivered`. After that approval, `SDD/prd/001-harness/prd.md:70` treats `REQ-BLOG-001` through `REQ-BLOG-005` as live. A harness diff that changes a file outside `SDD/` then fails `SDD/prd/001-harness/prd.md:86` when `SDD/specs/002-blog/` is absent, and fails `SDD/prd/001-harness/prd.md:91` when that directory is present and those live requirements have no tests. Those tests wait until feature 001 is `Delivered`.

Should-fix: `SDD/prd/002-blog/prd.md:40` (REQ-BLOG-001) requires a static site built with Astro at the version pinned in the tech stack. `SDD/project/tech-stack.md:22` leaves that version unpinned. The scenario at `SDD/prd/002-blog/prd.md:55` assumes the pin is present. `SDD/prd/001-harness/prd.md:116` (REQ-HRN-020) forbids inventing the pin. The open questions in this PRD do not ask which Astro version to pin.

Should-fix: `SDD/prd/002-blog/prd.md:44` (REQ-BLOG-003) requires rendering a post written in Markdown or MDX. The scenario at `SDD/prd/002-blog/prd.md:69` is one Given for both formats, so a Markdown-only build satisfies it. `SDD/project/tech-stack.md:77` lists Markdown and MDX.

Nit: `SDD/prd/002-blog/prd.md:46` (REQ-BLOG-004) covers each published post. `SDD/project/glossary.md:8` defines a post as writing stored as Markdown or MDX. This PRD states no rule for a stored post that is unpublished, while `SDD/prd/002-blog/prd.md:44` gives every stored post a page.

Nit: Round 1 in this file cites `SDD/prd/002-blog/prd.md:37`, `SDD/prd/002-blog/prd.md:50`, and `SDD/prd/002-blog/prd.md:11` for wording this PRD no longer uses. The current Astro scenario is `SDD/prd/002-blog/prd.md:55`. The current author rule is `SDD/prd/002-blog/prd.md:42`.

Verdict: Changes needed

### Round 3 (2026-12-03)

Should-fix: `SDD/prd/002-blog/prd.md:42` (REQ-BLOG-001) builds a static site when an Astro version is pinned and forbids the build when it is not. `SDD/prd/001-harness/prd.md:122` (REQ-HRN-019) builds when a build command is named and forbids inventing a command when it is not. `SDD/project/tech-stack.md:22` and `SDD/project/tech-stack.md:55` are separate unpinned lines. Pinning one without the other gives the two requirements opposite build actions. `SDD/_shared/skills/bootstrap-harness/SKILL.md:44` follows the harness rule.

Should-fix: `SDD/prd/002-blog/prd.md:48` (REQ-BLOG-003) requires an MDX page and has no unpinned-version branch. `SDD/project/tech-stack.md:30` leaves the Markdown and MDX versions unpinned. `SDD/prd/001-harness/prd.md:125` (REQ-HRN-020) forbids inventing a pin. REQ-BLOG-001 has the missing-pin branch. The open questions do not ask which MDX version to pin.

Should-fix: `SDD/prd/002-blog/prd.md:51` (REQ-BLOG-004) requires a reader to open each stored post from the site. The scenario at `SDD/prd/002-blog/prd.md:88` does not say where that opening starts. `SDD/prd/002-blog/prd.md:116` leaves the home page undecided, and no requirement names another index.

Should-fix: `SDD/prd/002-blog/prd.md:92` accepts REQ-BLOG-005 when a reader opens `abindran.com` and the site is served. `SDD/prd/001-harness/prd.md:347` publishes `main` only after the owner merges, and `SDD/prd/001-harness/prd.md:349` keeps Namecheap DNS owner-only. `SDD/_shared/traceability.md:8` requires a passing test for each live requirement the pull request implements. The PRD states no outcome the agent can show before that publish.

Should-fix: `SDD/prd/002-blog/prd.md:36` places the hold in Non-goals: status stays `Draft` or `Ready` until feature 001 is `Delivered`. It has no REQ ID and no scenario. `SDD/AI_ROOT.md:13` keeps gates in the workflow, and `SDD/_shared/workflow.md:26` allows `Ready` to `Approved` without that hold. `SDD/specs/002-blog/status.md:17` says implementation waits until that approval, and this section does not name an approval. An approval before feature 001 is `Delivered` makes `SDD/prd/001-harness/prd.md:76` treat `REQ-BLOG-001` through `REQ-BLOG-005` as live.

Nit: Round 2 cites lines this PRD no longer uses for those claims. `SDD/prd/002-blog/prd.md:35` is the unpublished-post non-goal. `SDD/prd/002-blog/prd.md:40` is blank. `SDD/prd/002-blog/prd.md:44` is the missing-Astro branch of REQ-BLOG-001. `SDD/prd/001-harness/prd.md:116` is REQ-HRN-017. `SDD/project/tech-stack.md:77` is outside the file.

Verdict: Changes needed

### Round 4 (2026-12-03)

Blocker: `SDD/prd/002-blog/prd.md:52` (REQ-BLOG-004) requires a page that lets a reader open each stored post. `SDD/project/glossary.md:9` defines a page as HTML produced by the build. `SDD/prd/002-blog/prd.md:55` (REQ-BLOG-005) requires that build to record `abindran.com`. `SDD/prd/002-blog/prd.md:41` (REQ-BLOG-001) forbids the build when the Astro version or the build command is missing. `SDD/project/tech-stack.md:22` and `SDD/project/tech-stack.md:56` are both unpinned, so the forbid branch is this stack. The scenario at `SDD/prd/002-blog/prd.md:111` is a production build, which that forbid branch withholds. `SDD/prd/002-blog/prd.md:58` (REQ-BLOG-006) delays approval and leaves the three requirements in force together once this PRD is `Approved`.

Should-fix: `SDD/prd/002-blog/prd.md:41` (REQ-BLOG-001) forbids the site build when the Astro version is missing. `SDD/prd/001-harness/prd.md:123` (REQ-HRN-019) builds static files when a build command is named, and `SDD/_shared/skills/bootstrap-harness/SKILL.md:47` does the same. `SDD/project/tech-stack.md:22` and `SDD/project/tech-stack.md:56` are separate lines. Pinning the build command and leaving Astro unpinned makes the blog requirement forbid the build the harness requirement requires. Both are live after feature 001 is `Delivered` and this PRD is `Approved`.

Should-fix: `SDD/prd/002-blog/prd.md:46` (REQ-BLOG-003) renders a Markdown post when a Markdown version is pinned and an MDX post when an MDX version is pinned. The scenarios at `SDD/prd/002-blog/prd.md:91` and `SDD/prd/002-blog/prd.md:99` only forbid inventing the missing version. `SDD/prd/002-blog/prd.md:52` (REQ-BLOG-004) still requires every stored post to be openable, and `SDD/prd/002-blog/prd.md:35` says every stored post is published. `SDD/project/tech-stack.md:3` forbids running a tool with no exact version. `SDD/project/tech-stack.md:30` leaves both versions unpinned. `SDD/prd/001-harness/prd.md:126` (REQ-HRN-020) forbids inventing the pin. The open questions in this PRD do not ask which Markdown or MDX version to pin.

Should-fix: `SDD/prd/002-blog/prd.md:58` (REQ-BLOG-006) leaves this PRD's `status` unchanged when it would become `Approved` or `Delivered` while feature 001 is not `Delivered`. The requirement does not mention the feature status file. `SDD/_shared/workflow.md:29` sets that file to `Approved` on PRD approval, and `SDD/_shared/workflow.md:80` sets it to `Delivered` at Deliver. `SDD/prd/001-harness/prd.md:71` (REQ-HRN-008) fails the traceability check when the two files differ. The scenario at `SDD/prd/002-blog/prd.md:123` covers an approval to `Approved` and has no `Delivered` case.

Nit: `SDD/prd/002-blog/prd.md:56` (REQ-BLOG-005) says a reader shall get the site. `SDD/_shared/requirements-format.md:16` writes the event-driven form as "the system shall".

Nit: Round 3 cites lines this PRD no longer uses for those claims. `SDD/_shared/skills/bootstrap-harness/SKILL.md:44` is the CI step. `SDD/prd/001-harness/prd.md:125` is the end of REQ-HRN-019. `SDD/prd/002-blog/prd.md:36` is blank. `SDD/prd/002-blog/prd.md:40` is the Astro build sentence. `SDD/prd/002-blog/prd.md:44` is REQ-BLOG-002. `SDD/prd/002-blog/prd.md:51` closes REQ-BLOG-003. `SDD/prd/002-blog/prd.md:88` is the pinned-Markdown scenario. `SDD/prd/002-blog/prd.md:116` is the reader opening `abindran.com`. `SDD/specs/002-blog/status.md:17` names the later approval command.

Verdict: Changes needed

### Round 5 (2026-12-03)

Should-fix: `SDD/prd/002-blog/prd.md:47` (REQ-BLOG-003) renders a stored Markdown or MDX post only when that format's version is pinned and the `REQ-HRN-019` build runs. Otherwise it does not render the page. `SDD/prd/002-blog/prd.md:54` (REQ-BLOG-004) requires a page that lets a reader open each stored post whenever that build runs, with no version clause. The scenario at `SDD/prd/002-blog/prd.md:110` has a stored post and no version. `SDD/prd/002-blog/prd.md:35` says every stored post is published. `SDD/project/glossary.md:8` defines a post as stored Markdown or MDX, and `SDD/project/glossary.md:9` defines a page as HTML from the build. `SDD/project/tech-stack.md:30`, `SDD/project/tech-stack.md:31`, and `SDD/project/tech-stack.md:56` are separate lines. A pinned build command and an unpinned Markdown version makes the build run, leaves the stored post with no page, and still requires a reader to open it.

Should-fix: `SDD/prd/002-blog/prd.md:59` (REQ-BLOG-005) records `abindran.com` as the site host in the build. `SDD/prd/002-blog/prd.md:60` then says the owner connects that host. `SDD/project/glossary.md:7` defines `abindran.com` as the domain. `SDD/project/tech-stack.md:55` leaves Host unpinned, and `SDD/project/tech-stack.md:58` already sets the domain. `SDD/prd/001-harness/prd.md:360` connects the host recorded in the tech stack, which is the provider, and `SDD/prd/001-harness/prd.md:362` keeps Namecheap DNS for that provider owner-only.

Should-fix: `SDD/prd/002-blog/prd.md:60` (REQ-BLOG-005) says that once the owner has connected the host and its DNS, a reader gets the site. That sentence does not require the `REQ-HRN-019` build to have run. `SDD/prd/002-blog/prd.md:62` forbids inventing a build when that build does not run. `SDD/project/glossary.md:6` defines the site as the static pages, and `SDD/project/glossary.md:9` defines a page as HTML from the build. `SDD/project/tech-stack.md:56` leaves the build command unpinned, so the no-build branch is this stack. The scenario at `SDD/prd/002-blog/prd.md:124` serves the site after DNS connection and does not include a build.

Nit: `SDD/prd/002-blog/prd.md:61` says a reader shall get the site. `SDD/_shared/requirements-format.md:16` writes the event-driven form as "the system shall".

Nit: `SDD/prd/002-blog/prd.md:26` says serving a page does not wait on a server to render it. No `REQ-BLOG` ID states that outcome.

Nit: Round 4 cites lines this PRD no longer uses for those claims. `SDD/prd/002-blog/prd.md:52` is inside REQ-BLOG-003. REQ-BLOG-004 starts at `SDD/prd/002-blog/prd.md:54`. `SDD/prd/002-blog/prd.md:55` is inside REQ-BLOG-004. REQ-BLOG-005 starts at `SDD/prd/002-blog/prd.md:58`. `SDD/prd/002-blog/prd.md:41` does not forbid the build. `SDD/prd/002-blog/prd.md:43` says this requirement does not stop `REQ-HRN-019`. `SDD/prd/002-blog/prd.md:111` is the post-opening scenario. `SDD/prd/002-blog/prd.md:63` is REQ-BLOG-006.

Verdict: Changes needed

### Round 6 (2026-12-03)

Should-fix: `SDD/prd/002-blog/prd.md:59` (REQ-BLOG-004) says that when the build does not run, or that version is absent, the system shall not invent a page for that format. "That version" and "that format" follow the MDX sentence. The Markdown sentence at `SDD/prd/002-blog/prd.md:55` has no matching absent-version sentence. The scenario at `SDD/prd/002-blog/prd.md:120` still forbids a Markdown page when that version is absent. No scenario covers a listed MDX version, an absent MDX version, or a build that does not run. `SDD/prd/002-blog/prd.md:51` (REQ-BLOG-003) also withholds pages when the build does not run. The scenarios at `SDD/prd/002-blog/prd.md:99` and `SDD/prd/002-blog/prd.md:109` cover an absent version while the build is the thing that would run.

Should-fix: `SDD/prd/002-blog/prd.md:35` says every stored post is published. `SDD/prd/002-blog/prd.md:52` (REQ-BLOG-003) does not render a page when the build does not run or a version is absent. `SDD/prd/002-blog/prd.md:59` (REQ-BLOG-004) does not invent a page in those cases. `SDD/project/tech-stack.md:30` and `SDD/project/tech-stack.md:31` leave the Markdown and MDX versions unpinned, so those branches are this stack. `SDD/project/glossary.md:8` defines a post as stored Markdown or MDX. `SDD/project/glossary.md:9` defines a page as HTML from the build. A stored post then has no page. The publication sentence has no REQ ID and no scenario.

Should-fix: `SDD/prd/002-blog/prd.md:63` (REQ-BLOG-005) records `abindran.com` as the site host in the build. `SDD/project/glossary.md:7` defines that name as the domain. `SDD/project/tech-stack.md:58` already sets the domain. `SDD/project/tech-stack.md:55` leaves Host unpinned. `SDD/prd/002-blog/prd.md:64` then serves the site after the owner connects the host named in the tech stack, which is the provider. `SDD/prd/001-harness/prd.md:384` keeps the Namecheap DNS records for that provider owner-only, and the serve sentence does not require them. The scenario at `SDD/prd/002-blog/prd.md:131` serves the site after host connection and does not include DNS.

Should-fix: `SDD/prd/002-blog/prd.md:41` (REQ-BLOG-001) uses the listed Astro version for the `REQ-HRN-019` build. `SDD/prd/002-blog/prd.md:42` says a missing Astro version does not stop that build. The scenario at `SDD/prd/002-blog/prd.md:82` says the build still runs. `SDD/project/tech-stack.md:3` allows the harness to run a tool only when that file lists the tool and an exact version. `SDD/project/tech-stack.md:9` says the recorded-intent lines are not version pins. `SDD/project/tech-stack.md:12` and `SDD/project/tech-stack.md:22` both leave Astro's version unpinned. `SDD/project/tech-stack.md:56` leaves the build command unpinned on its own line. A listed build command would run Astro with no exact version.

Nit: `SDD/prd/002-blog/prd.md:25` says serving a page does not wait on a server to render it. No `REQ-BLOG` ID states that outcome. `SDD/prd/002-blog/prd.md:61` says which page is the home page is an open question, inside REQ-BLOG-004. That sentence is not an EARS form. The same question is `SDD/prd/002-blog/prd.md:168`.

Nit: Round 5 cites lines this PRD no longer uses for those claims. `SDD/prd/002-blog/prd.md:59` is the absent-version sentence inside REQ-BLOG-004. REQ-BLOG-005 starts at `SDD/prd/002-blog/prd.md:62`. `SDD/prd/002-blog/prd.md:64` is the host-connection sentence. `SDD/prd/002-blog/prd.md:115` is the post-opening scenario, and it includes a Markdown version. `SDD/prd/002-blog/prd.md:131` is the serve scenario. `SDD/prd/001-harness/prd.md:382` connects the host recorded in the tech stack. `SDD/prd/002-blog/prd.md:61` is the home-page sentence.

Verdict: Changes needed

### Round 7 (2026-12-03)

Should-fix: `SDD/prd/002-blog/prd.md:43` (REQ-BLOG-001) does not invent an Astro version when none is listed, and `SDD/prd/002-blog/prd.md:44` says this requirement does not stop `REQ-HRN-019`. The scenario at `SDD/prd/002-blog/prd.md:88` also says Astro is not invoked. `SDD/prd/001-harness/prd.md:132` (REQ-HRN-019) builds with the listed command and does not invoke a tool whose exact version is not listed. `SDD/_shared/skills/bootstrap-harness/SKILL.md:54` builds with that command and has no unversioned-tool clause. `SDD/project/tech-stack.md:4` allows a run when the command text is listed, and `SDD/project/tech-stack.md:23` leaves Astro's version unpinned. A listed build command that invokes Astro cannot both run and not invoke Astro.

Should-fix: `SDD/prd/002-blog/prd.md:52` (REQ-BLOG-003) does not render a Markdown or MDX page when the build does not run. No scenario uses that Given. `SDD/prd/002-blog/prd.md:53` does not invent an absent version and does not mention the page. The scenarios at `SDD/prd/002-blog/prd.md:105` and `SDD/prd/002-blog/prd.md:115` say no page is rendered. That page outcome is `SDD/prd/002-blog/prd.md:61` and `SDD/prd/002-blog/prd.md:62` (REQ-BLOG-004).

Nit: `SDD/prd/002-blog/prd.md:64` says which page is the home page is an open question, inside REQ-BLOG-004. That sentence is not an EARS form. The same question is `SDD/prd/002-blog/prd.md:186`.

Nit: `SDD/prd/002-blog/prd.md:25` says serving a page does not wait on a server to render it. No `REQ-BLOG` ID states that outcome.

Nit: `SDD/prd/002-blog/prd.md:66` records `abindran.com` as the site host. `SDD/project/glossary.md:7` defines that name as the domain. `SDD/project/tech-stack.md:59` already sets the domain. `SDD/project/tech-stack.md:56` leaves Host unpinned. `SDD/prd/002-blog/prd.md:67` then connects the host named in the tech stack, which is that provider line.

Nit: Round 6 cites lines this PRD no longer uses for those claims. `SDD/prd/002-blog/prd.md:59` is the MDX opening sentence. The absent-Markdown sentence is `SDD/prd/002-blog/prd.md:61`. The absent-MDX sentence is `SDD/prd/002-blog/prd.md:62`. `SDD/prd/002-blog/prd.md:55` starts the Markdown opening sentence, and it now has the absent branch at `SDD/prd/002-blog/prd.md:61`. `SDD/prd/002-blog/prd.md:120` is the positive Markdown Given. The forbid Then is `SDD/prd/002-blog/prd.md:127`. `SDD/prd/002-blog/prd.md:99` and `SDD/prd/002-blog/prd.md:109` are the positive Givens. The absent-version scenarios start at `SDD/prd/002-blog/prd.md:103` and `SDD/prd/002-blog/prd.md:113`. `SDD/prd/002-blog/prd.md:35` says a stored post is published only when the build renders its page. `SDD/prd/002-blog/prd.md:63` is the absent-MDX sentence. REQ-BLOG-005 starts at `SDD/prd/002-blog/prd.md:65`. `SDD/prd/002-blog/prd.md:64` is the home-page sentence. The host-connection sentence is `SDD/prd/002-blog/prd.md:67`. `SDD/prd/002-blog/prd.md:131` is the MDX opening Then. The serve scenario is `SDD/prd/002-blog/prd.md:148`. `SDD/prd/002-blog/prd.md:44` says this requirement does not stop `REQ-HRN-019`. `SDD/prd/002-blog/prd.md:88` says Astro is not invoked. `SDD/project/tech-stack.md:13` is the recorded Astro line. The framework line is `SDD/project/tech-stack.md:23`. `SDD/project/tech-stack.md:55` is CI check commands. Host is `SDD/project/tech-stack.md:56`. The build command is `SDD/project/tech-stack.md:57`. The domain is `SDD/project/tech-stack.md:59`. `SDD/prd/001-harness/prd.md:418` is the Namecheap DNS prohibition.

Verdict: Changes needed

### Round 8 (2026-12-03)

Should-fix: `SDD/prd/002-blog/prd.md:40` (REQ-BLOG-001) uses the listed Astro version when the `REQ-HRN-019` build runs. `SDD/prd/002-blog/prd.md:43` does not invent an Astro version, and `SDD/prd/002-blog/prd.md:44` says `REQ-HRN-019` shall not run a command that invokes Astro. The scenario at `SDD/prd/002-blog/prd.md:88` says that command does not run. `SDD/_shared/skills/bootstrap-harness/SKILL.md:54` builds whenever a build command is listed and has no clause for an unversioned tool. `SDD/_shared/skills/bootstrap-harness/SKILL.md:17` stops a command step only when its command text is absent. `SDD/prd/001-harness/prd.md:136` (REQ-HRN-019) does not run a command that would invoke a tool whose exact version is not listed. `SDD/project/tech-stack.md:23` leaves Astro's version unpinned, and `SDD/project/tech-stack.md:57` leaves the build command unpinned. A listed build command that invokes Astro makes the skill build and this requirement refuse the run.

Should-fix: `SDD/prd/002-blog/prd.md:46` (REQ-BLOG-002) requires Shankaranaarayanan as the only author on every built page. The scenario at `SDD/prd/002-blog/prd.md:94` views a built page, and `SDD/prd/002-blog/prd.md:95` accepts that page. A build with the name on one page and absent from the others meets the scenario.

Nit: `SDD/prd/002-blog/prd.md:64` says which page is the home page is an open question, inside REQ-BLOG-004. That sentence is not an EARS form. The same question is `SDD/prd/002-blog/prd.md:191`.

Nit: `SDD/prd/002-blog/prd.md:25` says serving a page does not wait on a server to render it. No `REQ-BLOG` ID states that outcome.

Nit: `SDD/prd/002-blog/prd.md:66` records `abindran.com` as the site host. `SDD/project/glossary.md:7` defines that name as the domain. `SDD/project/tech-stack.md:59` already sets the domain. `SDD/project/tech-stack.md:56` leaves Host unpinned. `SDD/prd/002-blog/prd.md:67` then connects the host named in the tech stack, which is that provider line.

Nit: `SDD/prd/002-blog/prd.md:54` (REQ-BLOG-003) says that when a version is absent the system shall not invent it, and that sentence does not mention a page. The scenario at `SDD/prd/002-blog/prd.md:106` says no Markdown page is rendered. That page outcome is `SDD/prd/002-blog/prd.md:61` (REQ-BLOG-004). The no-render sentence at `SDD/prd/002-blog/prd.md:52` applies when the build does not run. The scenario at `SDD/prd/002-blog/prd.md:104` starts from an absent Markdown version while a build would run.

Nit: Round 7 cites lines that now hold a different sentence. `SDD/prd/002-blog/prd.md:44` now says `REQ-HRN-019` shall not run a command that invokes Astro. The "does not run" words are `SDD/prd/002-blog/prd.md:89`. `SDD/prd/001-harness/prd.md:132` is REQ-HRN-018. REQ-HRN-019 starts at `SDD/prd/001-harness/prd.md:134`. The unversioned-tool sentence is `SDD/prd/001-harness/prd.md:136`. `SDD/prd/002-blog/prd.md:52` is the MDX render sentence. The build-does-not-run sentence continues at `SDD/prd/002-blog/prd.md:53`, and the scenario is `SDD/prd/002-blog/prd.md:118`. `SDD/prd/002-blog/prd.md:53` says the system shall not render those pages. The absent-version sentence is `SDD/prd/002-blog/prd.md:54`. `SDD/prd/002-blog/prd.md:105` and `SDD/prd/002-blog/prd.md:115` are When lines. The page Thens start at `SDD/prd/002-blog/prd.md:106` and `SDD/prd/002-blog/prd.md:116`. `SDD/prd/002-blog/prd.md:186` is the dark-mode question. The home-page question is `SDD/prd/002-blog/prd.md:191`.

### Round 9 (2026-12-03)

Should-fix: `SDD/project/tech-stack.md:3` allows a run when the command text is listed. `SDD/_shared/skills/bootstrap-harness/SKILL.md:17` runs a command step when that text is listed, and `SDD/_shared/skills/bootstrap-harness/SKILL.md:19` stops that step only when the text is absent. `SDD/prd/002-blog/prd.md:43` (REQ-BLOG-001) does not invent an Astro version, and `SDD/prd/002-blog/prd.md:44` says `REQ-HRN-019` shall not run a command that invokes Astro. `SDD/_shared/skills/bootstrap-harness/SKILL.md:56` requires the build when a build command is listed, and `SDD/_shared/skills/bootstrap-harness/SKILL.md:57` forbids that command when it would invoke an unversioned tool. `SDD/project/tech-stack.md:23` leaves Astro's version unpinned. A listed build command that invokes Astro is allowed by the tech stack and the skill preamble, and this requirement refuses the run.

Should-fix: `SDD/project/tech-stack.md:9` says the recorded-intent lines are not version pins. `SDD/project/tech-stack.md:12` is `Astro. Version: not pinned`. `SDD/project/tech-stack.md:23` is `Framework: Astro. Version: not pinned`. `SDD/prd/002-blog/prd.md:41` (REQ-BLOG-001) uses an Astro version and does not say which line. `SDD/prd/001-harness/prd.md:40` (REQ-HRN-001) uses the framework version. Pinning only the framework line can leave this requirement on the absent branch. Pinning only the recorded-intent line can satisfy this requirement and not REQ-HRN-001, because `SDD/project/tech-stack.md:9` says that line is not a pin.

Should-fix: `SDD/prd/002-blog/prd.md:46` (REQ-BLOG-002) requires Shankaranaarayanan as the only author on every built page. `SDD/prd/002-blog/prd.md:94` views one built page, and `SDD/prd/002-blog/prd.md:95` accepts that page. `SDD/prd/002-blog/prd.md:57` (REQ-BLOG-004) requires a page that lets a reader open each stored Markdown post. `SDD/prd/002-blog/prd.md:125` has one stored post, and `SDD/prd/002-blog/prd.md:127` opens that post. The MDX scenario at `SDD/prd/002-blog/prd.md:135` is one stored post.

Should-fix: `SDD/prd/002-blog/prd.md:66` (REQ-BLOG-005) records `abindran.com` as the site host. `SDD/project/glossary.md:7` defines that name as the domain. `SDD/project/tech-stack.md:59` sets the domain. `SDD/project/tech-stack.md:56` leaves Host unpinned. `SDD/prd/002-blog/prd.md:67` then connects the host named in the tech stack, which is that provider line, and `SDD/prd/002-blog/prd.md:68` sets that host's DNS.

Should-fix: `SDD/prd/002-blog/prd.md:24` says posts live in the repository as Markdown or MDX. `SDD/prd/002-blog/prd.md:12` says the author edits the blog in this repository. No `REQ-BLOG` ID states that the post file is in the repository. `SDD/project/glossary.md:8` defines a post as stored Markdown or MDX and does not say where. `SDD/prd/002-blog/prd.md:50` renders a stored Markdown post.

Nit: `SDD/prd/002-blog/prd.md:64` says which page is the home page is an open question, inside REQ-BLOG-004. That sentence is not an EARS form. The same question is `SDD/prd/002-blog/prd.md:191`.

Nit: `SDD/prd/002-blog/prd.md:25` says serving a page does not wait on a server to render it. No `REQ-BLOG` ID states that outcome.

Nit: `SDD/prd/002-blog/prd.md:54` (REQ-BLOG-003) says that when a version is absent the system shall not invent it, and that sentence does not mention a page. `SDD/prd/002-blog/prd.md:106` says no Markdown page is rendered. That page outcome is `SDD/prd/002-blog/prd.md:61` (REQ-BLOG-004). `SDD/prd/002-blog/prd.md:53` withholds pages when the build does not run. `SDD/prd/002-blog/prd.md:105` starts from a build that would run.

Nit: Round 8 cites `SDD/_shared/skills/bootstrap-harness/SKILL.md:54` as the build. That line is the CI stop. The build step is `SDD/_shared/skills/bootstrap-harness/SKILL.md:56`, and `SDD/_shared/skills/bootstrap-harness/SKILL.md:57` now stops a command that would invoke an unversioned tool.

Verdict: Changes needed

### Round 10 (2026-12-03)

Should-fix: `SDD/prd/002-blog/prd.md:39` (REQ-BLOG-001) builds static files with the Astro version in the App section, and `SDD/prd/002-blog/prd.md:41` says that version is pinned. `SDD/project/tech-stack.md:6` says `to be pinned at the spec gate` is not a version, and `SDD/project/tech-stack.md:24` is that line. `SDD/prd/002-blog/prd.md:46` (REQ-BLOG-003) renders every Markdown post and every MDX post, and `SDD/prd/002-blog/prd.md:47` says those versions are pinned. `SDD/project/tech-stack.md:32` and `SDD/project/tech-stack.md:33` are still that placeholder. `SDD/project/tech-stack.md:3` does not run a tool without an exact version. `SDD/prd/001-harness/prd.md:130` (REQ-HRN-020) does not invent a pin. `SDD/prd/001-harness/prd.md:127` (REQ-HRN-019) builds only when a build command is listed and does not require the Astro version. `SDD/project/tech-stack.md:60` leaves that command on its own line. The scenarios at `SDD/prd/002-blog/prd.md:64` and `SDD/prd/002-blog/prd.md:78` start from pins and a running build. No `REQ-HRN` ID fails feature 001 while those lines stay unpinned, so feature 001 can be `Delivered` on this stack. `SDD/prd/002-blog/prd.md:55` (REQ-BLOG-006) then allows this PRD to become `Approved`, with REQ-BLOG-001 and REQ-BLOG-003 still unsatisfiable.

Should-fix: `SDD/prd/002-blog/prd.md:51` (REQ-BLOG-005) records `abindran.com` in the build with no condition that a build ran. `SDD/prd/002-blog/prd.md:52` serves the build after the owner connects the host and sets DNS, and that sentence also omits the build. The scenario at `SDD/prd/002-blog/prd.md:92` has the host and DNS and no build. `SDD/project/glossary.md:10` defines a page as HTML produced by the build. `SDD/project/tech-stack.md:60` leaves the build command unpinned, so `SDD/prd/001-harness/prd.md:127` (REQ-HRN-019) does not build on this stack.

Nit: `SDD/prd/002-blog/prd.md:83` says "those stored posts" and does not say which posts, or that more than one exists. `SDD/prd/002-blog/prd.md:49` (REQ-BLOG-004) requires every stored post. One post satisfies the scenario.

Verdict: Changes needed

### Round 11 (2026-12-09)

Should-fix: `SDD/prd/002-blog/prd.md:41` (REQ-BLOG-001) builds static files when the Astro version is written in the App section. `SDD/prd/002-blog/prd.md:43` says the build command is `REQ-HRN-019`, and that sentence is not an EARS form (`SDD/_shared/requirements-format.md:14`). `SDD/prd/001-harness/prd.md:124` builds when a build command is listed and does not require the App version. `SDD/_shared/skills/bootstrap-harness/SKILL.md:49` builds when that command and the tool versions it uses are listed. `SDD/project/tech-stack.md:12` says the Astro version pin is the App line. `SDD/project/tech-stack.md:25` and `SDD/project/tech-stack.md:62` are separate lines, and `SDD/project/tech-stack.md:6` says `to be pinned at the spec gate` is not a version. Writing the App version and leaving the build command unpinned makes this requirement build and `REQ-HRN-019` not build. Listing the build command and leaving the App line as that phrase makes `REQ-HRN-019` build and this requirement not apply. The scenario at `SDD/prd/002-blog/prd.md:65` starts from both, and `SDD/prd/002-blog/prd.md:67` starts after that build runs.

Should-fix: `SDD/prd/002-blog/prd.md:48` (REQ-BLOG-003) renders every Markdown post and every MDX post only when both versions are written. The scenario at `SDD/prd/002-blog/prd.md:77` does not mention those versions, and `SDD/prd/002-blog/prd.md:78` uses the build as the When. `SDD/project/tech-stack.md:33` and `SDD/project/tech-stack.md:34` are separate lines. One written version leaves the requirement silent, including for the format whose version is written. `SDD/prd/002-blog/prd.md:51` (REQ-BLOG-004) still requires a page that opens every stored post, with no version and no build. `SDD/project/glossary.md:10` defines a page as HTML from the build. `SDD/prd/002-blog/prd.md:37` allows this PRD to be approved before feature 001 is `Delivered`. `SDD/prd/001-harness/prd.md:80` then treats these IDs as live. `SDD/prd/002-blog/prd.md:36` withholds implementation until that delivery. `SDD/prd/001-harness/prd.md:93` checks an Approved feature when its spec directory is in a diff that changes a file outside `SDD/`, and `SDD/prd/001-harness/prd.md:101` fails that feature when a live requirement has no test. `SDD/_shared/traceability.md:5` ships that test with the implementation this non-goal withholds.

Should-fix: `SDD/prd/002-blog/prd.md:55` (REQ-BLOG-005) serves that build when the owner has connected the host and set that host's DNS. That WHEN does not say the build produced files. The scenario at `SDD/prd/002-blog/prd.md:93` adds the build. `SDD/project/glossary.md:8` says the host is the provider and not the domain. `SDD/project/tech-stack.md:68` says Namecheap DNS changes are owner-only. `SDD/prd/001-harness/prd.md:297` sets those records at Namecheap. `SDD/prd/002-blog/prd.md:108` says the owner sets the Namecheap DNS records that host documents. DNS set at the host, and not at Namecheap, meets this requirement and does not meet those three lines.

Nit: `SDD/prd/002-blog/prd.md:47` defines a post and is not an EARS form. `SDD/_shared/requirements-format.md:14` lists the forms. `SDD/project/glossary.md:9` already defines a post.

Nit: Round 10 cites lines this PRD no longer uses for those claims. `SDD/prd/002-blog/prd.md:41` is the conditional Astro WHEN. `SDD/prd/002-blog/prd.md:47` starts REQ-BLOG-003. `SDD/prd/002-blog/prd.md:51` is REQ-BLOG-004. REQ-BLOG-005 starts at `SDD/prd/002-blog/prd.md:53`. The REQ-BLOG-006 removal note is `SDD/prd/002-blog/prd.md:58`. `SDD/prd/002-blog/prd.md:65` is the Astro scenario Given. `SDD/prd/002-blog/prd.md:84` is the two-post Given. `SDD/prd/002-blog/prd.md:93` includes the build in the serve Given. `SDD/project/tech-stack.md:25` is the App Astro line. `SDD/project/tech-stack.md:33` is the Markdown version. `SDD/project/tech-stack.md:62` is the build command. `SDD/prd/001-harness/prd.md:124` is REQ-HRN-019. REQ-HRN-020 starts at `SDD/prd/001-harness/prd.md:127`.

Verdict: Changes needed

### Round 12 (2026-12-09)

Should-fix: `SDD/prd/002-blog/prd.md:41` (REQ-BLOG-001) applies when `REQ-HRN-019` has built and the App section lists an Astro version, and the system shall have used that version. `SDD/project/tech-stack.md:12` says that pin is the App line, `SDD/project/tech-stack.md:25`, and `SDD/project/tech-stack.md:6` says the placeholder is not a version. `SDD/prd/001-harness/prd.md:117` (REQ-HRN-019) builds when a build command and the exact versions of the tools that command runs are listed. `SDD/project/tech-stack.md:62` is a different line, and `SDD/_shared/skills/bootstrap-harness/SKILL.md:47` follows REQ-HRN-019. A version written only on the build line builds under REQ-HRN-019, and this requirement does not apply. A version written only on the App line meets this requirement's version half and meets REQ-HRN-019 only when that line is the versions of the tools the command runs. The scenario at `SDD/prd/002-blog/prd.md:63` starts from both the build and the App version.

Should-fix: `SDD/prd/002-blog/prd.md:46` (REQ-BLOG-003) renders every post file only when the Markdown version and the MDX version are both written and `REQ-HRN-019` has built. `SDD/project/tech-stack.md:33` and `SDD/project/tech-stack.md:34` are separate lines. One written version leaves the requirement silent, including for the format whose version is written. The scenario at `SDD/prd/002-blog/prd.md:77` has two post files and does not say that one is Markdown and one is MDX. Two Markdown files meet that scenario with no MDX page. `SDD/project/glossary.md:9` defines a post as one Markdown or MDX file in the repository, so that set includes `README.md` and the Markdown files under `SDD/`. `SDD/prd/002-blog/prd.md:35` says every post file in the repository is published. No requirement names a directory that excludes those files.

Should-fix: `SDD/prd/002-blog/prd.md:53` (REQ-BLOG-005) records `abindran.com` and serves the build when the owner has connected the host and set that host's DNS. `SDD/project/glossary.md:8` says the host is the provider and not the domain. `SDD/project/tech-stack.md:68` says Namecheap DNS changes are owner-only. `SDD/prd/001-harness/prd.md:293` sets those records at Namecheap. `SDD/prd/002-blog/prd.md:106` says the owner sets the Namecheap DNS records that host documents. DNS set at the host, and not at Namecheap, meets this requirement and does not meet those three lines. The record-the-domain outcome is in that same WHEN, so it is not required before the owner-only DNS step. The scenario at `SDD/prd/002-blog/prd.md:89` uses that same WHEN.

Should-fix: `SDD/prd/002-blog/prd.md:37` allows this PRD to be approved before feature 001 is `Delivered`, and `SDD/prd/002-blog/prd.md:36` withholds implementation until then. `SDD/prd/002-blog/prd.md:32` ships this feature's tests with this feature's implementation. `SDD/prd/001-harness/prd.md:71` treats an `Approved` PRD as the live source. `SDD/prd/001-harness/prd.md:86` checks the single `Approved` feature that is not `Delivered` even when its spec directory is absent, and `SDD/prd/001-harness/prd.md:92` says that pull request implements that feature's live requirements. After feature 001 is `Delivered`, this PRD is that feature. `SDD/prd/001-harness/prd.md:94` then fails an outside-`SDD/` diff when these live requirements have no test, and `SDD/_shared/traceability.md:5` ships that test in that same pull request.

Nit: Round 11 cites lines this PRD no longer uses for those claims. `SDD/prd/002-blog/prd.md:41` is the WHEN that the harness build used the App version. `SDD/prd/002-blog/prd.md:43` is that use. The non-EARS build-command sentence is gone. REQ-BLOG-003 starts at `SDD/prd/002-blog/prd.md:46`. REQ-BLOG-004 starts at `SDD/prd/002-blog/prd.md:49`. REQ-BLOG-005 starts at `SDD/prd/002-blog/prd.md:52`, and that WHEN includes the build producing files. The Astro Given is `SDD/prd/002-blog/prd.md:63`. `SDD/prd/002-blog/prd.md:67` says the build used that version. The two-post Given starts at `SDD/prd/002-blog/prd.md:76`. `SDD/prd/002-blog/prd.md:78` is "When the pages are opened". The serve Given is `SDD/prd/002-blog/prd.md:89`. `SDD/prd/002-blog/prd.md:106` is the Namecheap sentence. `SDD/prd/001-harness/prd.md:117` is REQ-HRN-019. `SDD/prd/001-harness/prd.md:71` is the Approved live source. `SDD/prd/001-harness/prd.md:86` is the single-Approved check. `SDD/prd/001-harness/prd.md:94` is REQ-HRN-012. `SDD/prd/001-harness/prd.md:293` is Namecheap DNS. `SDD/_shared/skills/bootstrap-harness/SKILL.md:47` is the build WHEN.

Verdict: Changes needed

## Validation

Each check is one of `local`, `CI`, `unavailable`, or `not applicable`.

| Check | Record |
| --- | --- |
| Lint | unavailable |
| Unit tests | not applicable |
| End-to-end tests | not applicable |
| Traceability check | unavailable |
| Build | not applicable |
| Relative link check | local |

NEVER record a check as passed that did not run.
