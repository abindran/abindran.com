import { previewRows, type PreviewInput } from "./preview-rows.ts";
import type { Platform } from "../lib/distribute.ts";

export type { PreviewInput, PreviewRow } from "./preview-rows.ts";
export { previewRows } from "./preview-rows.ts";

/**
 * Preview drawer for the distribution platforms.
 *
 * @param props - Draft fields and optional result text per platform.
 * @returns The drawer element tree.
 */
export function PreviewDrawer(props: {
  readonly input: PreviewInput;
  readonly results?: Readonly<Partial<Record<Platform, string>>>;
  readonly onAction?: (platform: Platform) => void;
}) {
  const rows = previewRows(props.input);
  return (
    <section aria-label="Previews">
      <h2>Previews</h2>
      <ul>
        {rows.map((row) => (
          <li key={row.platform} data-platform={row.platform}>
            <span>{row.label}</span>
            <span>{row.countLabel}</span>
            <span>{row.canonical}</span>
            {row.overLimit ? <span>Over the limit</span> : null}
            <button
              type="button"
              disabled={row.overLimit && row.button !== "Copy" ? true : false}
              onClick={() => props.onAction?.(row.platform)}
            >
              {row.button}
            </button>
            {row.shareUrl ? (
              <a href={row.shareUrl} target="_blank" rel="noopener noreferrer">
                Share
              </a>
            ) : null}
            {props.results?.[row.platform] ? (
              <span>{props.results[row.platform]}</span>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
