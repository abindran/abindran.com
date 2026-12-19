import { defineMiddleware } from "astro:middleware";
import { cmsShellTags, injectCmsShell } from "./lib/cms-shell.ts";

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
  headers.set("cache-control", "no-store");
  const nextHtml = injectCmsShell(html, cmsShellTags());
  headers.delete("content-length");
  return new Response(nextHtml, { status: response.status, headers });
});
