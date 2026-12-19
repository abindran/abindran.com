import { defineMiddleware } from "astro:middleware";

/**
 * Sets `noindex` on the CMS and API, and adds the CMS manifest on `/keystatic/`.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const path = context.url.pathname;
  if (
    (path.startsWith("/api/keystatic") || path.startsWith("/keystatic")) &&
    path !== "/" &&
    !path.endsWith("/")
  ) {
    return context.rewrite(`${path}/${context.url.search}`);
  }
  const response = await next();
  const cms = path === "/keystatic" || path.startsWith("/keystatic/");
  const api = path === "/api" || path.startsWith("/api/");
  if (!cms && !api) {
    return response;
  }
  const headers = new Headers(response.headers);
  headers.set("x-robots-tag", "noindex");
  if (!cms || !(headers.get("content-type") ?? "").includes("text/html")) {
    return new Response(response.body, { status: response.status, headers });
  }
  const html = await response.text();
  if (html === "[object Object]" || !/<!DOCTYPE html|<html[\s>]/i.test(html)) {
    return new Response(html, { status: response.status, headers });
  }
  const strip =
    '<script>if(location.pathname.startsWith("/keystatic/")&&location.pathname.length>"/keystatic/".length&&location.pathname.endsWith("/")){history.replaceState(null,"",location.pathname.replace(/\\/+$/,"")+location.search+location.hash);}</script>';
  const head = [
    '<link rel="stylesheet" href="/cms.css" />',
    '<link rel="manifest" href="/cms.webmanifest" />',
    '<link rel="icon" href="/cms-icon.png" />',
    '<meta name="apple-mobile-web-app-capable" content="yes" />',
    '<meta name="mobile-web-app-capable" content="yes" />',
  ].join("");
  const body = '<script src="/cms.js" defer></script>';
  const nextHtml =
    `${strip}${html.includes("</head>") ? html.replace("</head>", `${head}</head>`) : `${head}${html}`}${html.includes("</body>") ? "" : body}`.replace(
      "</body>",
      `${body}</body>`,
    );
  headers.delete("content-length");
  return new Response(nextHtml, { status: response.status, headers });
});
