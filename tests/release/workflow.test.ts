import { describe, expect, test } from "vitest";
import { readRepoFile } from "../helpers.ts";
import { stepIndex, workflowJobs } from "../workflow-text.ts";

const release = readRepoFile(".github/workflows/release.yml");
const job = workflowJobs(release).get("release");

const DEPLOY_ENV = [
  "CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}",
  "CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}",
  "CF_PAGES_PROJECT_MAIN: ${{ vars.CF_PAGES_PROJECT_MAIN }}",
  "CF_PAGES_PROJECT_BLOG: ${{ vars.CF_PAGES_PROJECT_BLOG }}",
];

function step(fragment: string): string {
  return job?.steps[stepIndex(job, fragment)] ?? "";
}

describe("release workflow", () => {
  test("[REQ-HAR-012] Release is dispatch-only with ref and tag inputs, write contents, read checks, and one release at a time", () => {
    expect(release.startsWith("name: Release\n")).toBe(true);
    expect(release).toMatch(/^on:\n {2}workflow_dispatch:\n {4}inputs:\n/m);
    expect(release).not.toMatch(/^ {2}(push|pull_request):/m);
    expect(release).toMatch(/ {6}ref:\n(?: {8}.+\n)* {8}default: main\n/);
    expect(release).toMatch(/ {6}tag:\n(?: {8}.+\n)* {8}required: false\n/);
    expect(release).toContain(
      "permissions:\n  contents: write\n  checks: read\n",
    );
    expect(release).toContain(
      "concurrency:\n  group: release\n  cancel-in-progress: false\n",
    );
  });

  test("[REQ-HAR-012] checkout fetches full history and tags, then Node and pnpm are set up before preflight", () => {
    const checkout = stepIndex(job, "uses: actions/checkout@");
    expect(job?.steps[checkout]).toContain("fetch-depth: 0");
    expect(job?.steps[checkout]).toContain("fetch-tags: true");
    const order = [
      checkout,
      stepIndex(job, "uses: actions/setup-node@"),
      stepIndex(job, "run: corepack enable"),
      stepIndex(job, "run: pnpm install --frozen-lockfile"),
      stepIndex(job, "run: pnpm release:preflight"),
    ];
    expect(order.every((index) => index >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(job?.steps[order[1] ?? 0]).toContain("node-version-file: .nvmrc");
  });

  test("[REQ-HAR-012] secrets and variables are passed as env to preflight and deploy", () => {
    for (const fragment of [
      "run: pnpm release:preflight",
      "wrangler pages deploy",
    ]) {
      const text = step(fragment);
      expect(text).toContain("env:");
      for (const line of DEPLOY_ENV) {
        expect(text).toContain(line);
      }
    }
    expect(release.match(/secrets\.CLOUDFLARE_API_TOKEN/g)?.length).toBe(2);
  });

  test("[REQ-HAR-012] preflight and CI verification run before the tag is created", () => {
    const preflight = stepIndex(job, "run: pnpm release:preflight");
    const resolve = stepIndex(job, "name: Resolve commit");
    const verify = stepIndex(job, "check_name=ci-pass");
    const version = stepIndex(job, "release:next-version --to");
    const build = stepIndex(job, "pnpm build");
    const tag = stepIndex(job, "git tag -a");
    const deploy = stepIndex(job, "wrangler pages deploy");
    const order = [preflight, resolve, verify, version, build, tag, deploy];
    expect(order.every((index) => index >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(step("check_name=ci-pass")).toContain(
      'if [ "$conclusion" != "success" ]; then',
    );
    expect(step("git tag -a")).toContain(
      'git tag -a "$VERSION" -m "$VERSION" "$SHA"',
    );
  });

  test("[REQ-HAR-012] the resolve step requires an annotated vX.Y.Z tag, or a ref that is an ancestor of origin/main", () => {
    const resolve = step("name: Resolve commit");
    expect(resolve).toContain("^v[0-9]+\\.[0-9]+\\.[0-9]+$");
    expect(resolve).toContain('git cat-file -t "refs/tags/$INPUT_TAG"');
    expect(resolve).toContain('!= "tag"');
    expect(resolve).toContain(
      'git merge-base --is-ancestor "$sha" origin/main',
    );
  });

  test("[REQ-HAR-012] the tag input skips the version and tag steps, and none skips build, tag, and deploy", () => {
    const version = step("release:next-version --to");
    expect(version).toContain(
      'if [ -n "$INPUT_TAG" ]; then\n            version="$INPUT_TAG"',
    );
    expect(version).toContain('if [ "$version" = "none" ]; then');
    expect(step("git tag -a")).toContain(
      "if: steps.version.outputs.version != 'none' && inputs.tag == ''",
    );
    for (const fragment of [
      "pnpm build",
      "wrangler pages deploy",
      "name: Summary",
    ]) {
      expect(step(fragment)).toContain(
        "if: steps.version.outputs.version != 'none'",
      );
    }
  });

  test("[REQ-HAR-012] deploy runs wrangler pages deploy for both apps on the main branch, then writes the summary", () => {
    const deploy = step("wrangler pages deploy");
    expect(deploy).toContain(
      'pnpm exec wrangler pages deploy apps/main/dist --project-name "$CF_PAGES_PROJECT_MAIN" --branch main',
    );
    expect(deploy).toContain(
      'pnpm exec wrangler pages deploy apps/blog/dist --project-name "$CF_PAGES_PROJECT_BLOG" --branch main',
    );
    expect(step("name: Summary")).toContain("$GITHUB_STEP_SUMMARY");
  });

  test("[REQ-HAR-012] every action is pinned to a full commit SHA", () => {
    const uses = release.match(/uses: /g)?.length ?? 0;
    const pinned =
      release.match(/uses: [^@\s]+@[0-9a-f]{40}(?:\s|$)/g)?.length ?? 0;
    expect(uses).toBeGreaterThan(0);
    expect(pinned).toBe(uses);
  });

  test("[REQ-HAR-012] Build passes optional PUBLIC_* repository variables into the Astro build env", () => {
    const build = step("pnpm build");
    expect(build).toContain("env:");
    for (const line of [
      "PUBLIC_GISCUS_REPO: ${{ vars.PUBLIC_GISCUS_REPO }}",
      "PUBLIC_GISCUS_REPO_ID: ${{ vars.PUBLIC_GISCUS_REPO_ID }}",
      "PUBLIC_GISCUS_CATEGORY: ${{ vars.PUBLIC_GISCUS_CATEGORY }}",
      "PUBLIC_GISCUS_CATEGORY_ID: ${{ vars.PUBLIC_GISCUS_CATEGORY_ID }}",
      "PUBLIC_KEYSTATIC_GITHUB_APP_SLUG: ${{ vars.PUBLIC_KEYSTATIC_GITHUB_APP_SLUG }}",
    ]) {
      expect(build).toContain(line);
    }
  });
});
