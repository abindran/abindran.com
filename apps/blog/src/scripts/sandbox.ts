import { godboltUrl, type GodboltLang } from "../lib/sandbox.ts";

interface Payload {
  readonly kind: "sandpack" | "godbolt";
  readonly template: string | null;
  readonly lang: string | null;
  readonly source: string;
}

function parse(host: Element): Payload | null {
  const raw = host.getAttribute("data-sandbox");
  if (raw === null) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as {
      k?: string;
      t?: string | null;
      l?: string | null;
      s?: string;
    };
    if (parsed.k !== "sp" && parsed.k !== "gb") {
      return null;
    }
    return {
      kind: parsed.k === "sp" ? "sandpack" : "godbolt",
      template: parsed.t ?? null,
      lang: parsed.l ?? null,
      source: parsed.s ?? "",
    };
  } catch {
    return null;
  }
}

function inView(host: Element): boolean {
  const rect = host.getBoundingClientRect();
  return rect.bottom > 0 && rect.top < window.innerHeight;
}

function sandpackTemplate(
  template: string | null,
): "vanilla" | "vanilla-ts" | "react" | "static" {
  if (template === "typescript") return "vanilla-ts";
  if (template === "javascript") return "vanilla";
  if (template === "html" || template === "css") return "static";
  return "react";
}

async function mountSandpack(
  host: HTMLElement,
  payload: Payload,
): Promise<void> {
  const template = sandpackTemplate(payload.template);
  const [{ Sandpack }, React, { createRoot }] = await Promise.all([
    import("@codesandbox/sandpack-react"),
    import("react"),
    import("react-dom/client"),
  ]);
  host.replaceChildren();
  const root = createRoot(host);
  const extension =
    template === "vanilla-ts" ? "ts" : template === "react" ? "tsx" : "js";
  root.render(
    React.createElement(Sandpack, {
      template,
      files: {
        [`/index.${extension}`]: payload.source,
      },
    }),
  );
}

function mountGodbolt(host: HTMLElement, payload: Payload): void {
  const frame = document.createElement("iframe");
  frame.title = "Godbolt";
  frame.src = godboltUrl(
    (payload.lang ?? "rust") as GodboltLang,
    payload.source,
  );
  host.replaceChildren(frame);
}

async function activate(host: HTMLElement): Promise<void> {
  if (host.dataset.loaded === "1") {
    return;
  }
  host.dataset.loaded = "1";
  const payload = parse(host);
  if (payload === null) {
    return;
  }
  if (payload.kind === "sandpack") {
    await mountSandpack(host, payload);
    return;
  }
  mountGodbolt(host, payload);
}

/**
 * Binds lazy sandbox loaders after the page load event.
 */
export function bindSandboxes(): void {
  const hosts = [...document.querySelectorAll<HTMLElement>("[data-sandbox]")];
  if (hosts.length === 0) {
    return;
  }
  let armed = false;
  const arm = (): void => {
    armed = true;
  };
  if (document.readyState === "complete") {
    arm();
  } else {
    window.addEventListener("load", arm, { once: true });
  }
  for (const host of hosts) {
    const button = host.querySelector("button");
    button?.addEventListener("click", () => {
      void activate(host);
    });
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!armed) {
        return;
      }
      for (const host of hosts) {
        if (host.dataset.loaded === "1") {
          continue;
        }
        if (inView(host)) {
          void activate(host);
        }
      }
    },
    { passive: true },
  );
}
