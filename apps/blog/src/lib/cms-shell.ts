import { cmsAssets } from "../generated/cms-assets.ts";

/**
 * Head and body tags for the Keystatic companion assets.
 */
export interface CmsShellTags {
  readonly head: string;
  readonly body: string;
}

/**
 * Builds the companion `<link>` / `<script>` tags from the fingerprinted
 * asset manifest.
 *
 * @returns Head tags and the deferred body script tag.
 */
export function cmsShellTags(): CmsShellTags {
  const head = [
    `<link rel="stylesheet" href="${cmsAssets.cssHref}" integrity="${cmsAssets.cssIntegrity}" crossorigin="anonymous" />`,
    '<link rel="manifest" href="/cms.webmanifest" />',
    '<link rel="icon" href="/cms-icon.png" />',
    '<meta name="apple-mobile-web-app-capable" content="yes" />',
    '<meta name="mobile-web-app-capable" content="yes" />',
    '<script>if(location.pathname.startsWith("/keystatic/")&&location.pathname.length>"/keystatic/".length&&location.pathname.endsWith("/")){history.replaceState(null,"",location.pathname.replace(/\\/+$/,"")+location.search+location.hash);}</script>',
  ].join("");
  const body = `<script src="${cmsAssets.jsHref}" integrity="${cmsAssets.jsIntegrity}" crossorigin="anonymous" defer></script>`;
  return { head, body };
}

/**
 * Injects companion head and body tags into a Keystatic HTML document without
 * placing anything before `<!DOCTYPE html>`.
 *
 * @param html - The HTML document text.
 * @param tags - Head and body tags to inject.
 * @returns The rewritten HTML.
 */
export function injectCmsShell(html: string, tags: CmsShellTags): string {
  let document = html;
  if (/<\/head>/i.test(document)) {
    document = document.replace(/<\/head>/i, `${tags.head}</head>`);
  } else if (/<head\b[^>]*>/i.test(document)) {
    document = document.replace(
      /<head\b[^>]*>/i,
      (open) => `${open}${tags.head}`,
    );
  } else if (/<html\b[^>]*>/i.test(document)) {
    document = document.replace(
      /<html\b[^>]*>/i,
      (open) => `${open}<head>${tags.head}</head>`,
    );
  } else if (/<!DOCTYPE html\b[^>]*>/i.test(document)) {
    document = document.replace(
      /<!DOCTYPE html\b[^>]*>/i,
      (open) => `${open}<head>${tags.head}</head>`,
    );
  } else {
    document = `<!DOCTYPE html><head>${tags.head}</head>${document}`;
  }
  if (/<\/body>/i.test(document)) {
    document = document.replace(/<\/body>/i, `${tags.body}</body>`);
  } else {
    document = `${document}${tags.body}`;
  }
  return document;
}
