/**
 * Formats a successful view-count response for the byline.
 *
 * @param status - The HTTP status from `POST /api/views/`.
 * @param body - The parsed JSON body, or `null` when unavailable.
 * @returns The byline text, or `null` when the count stays hidden.
 */
export function viewCountLabel(
  status: number,
  body: { readonly count?: unknown } | null,
): string | null {
  if (status !== 200 || body === null || typeof body.count !== "number") {
    return null;
  }
  return body.count === 1 ? "1 view" : `${String(body.count)} views`;
}

/**
 * Posts a view for `[data-view-count]` and fills the span only on HTTP 200.
 */
export function applyViewCount(): void {
  const node = document.querySelector("[data-view-count]");
  if (!(node instanceof HTMLElement)) {
    return;
  }
  const slug = node.getAttribute("data-view-slug");
  if (slug === null || slug === "") {
    return;
  }
  fetch("/api/views/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug }),
  })
    .then(async (response) => {
      let body: { readonly count?: unknown } | null = null;
      if (response.status === 200) {
        body = (await response.json()) as { count?: unknown };
      }
      return { status: response.status, body };
    })
    .then((result) => {
      const label = viewCountLabel(result.status, result.body);
      if (label === null) {
        return;
      }
      node.textContent = label;
      node.hidden = false;
    })
    .catch(() => undefined);
}
