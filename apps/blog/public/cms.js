(function () {
  if (!location.pathname.startsWith("/keystatic")) return;
  const INDEX = "abindran-cms-draft-index";
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  const top = document.createElement("button");
  top.type = "button";
  top.textContent = "Publish";
  const bottom = document.createElement("button");
  bottom.type = "button";
  bottom.textContent = "Publish";
  const discard = document.createElement("button");
  discard.type = "button";
  discard.textContent = "Discard draft";
  const preview = document.createElement("section");
  preview.setAttribute("aria-label", "Preview");
  const store = "drafts";
  let timer = 0;
  let applied = "";

  function draftId() {
    return location.pathname.replace(/\/+$/, "") || location.pathname;
  }

  function storageKey(id) {
    return `abindran-cms-draft:${id}`;
  }

  function remember(id) {
    const raw = localStorage.getItem(INDEX);
    const ids = raw === null ? [] : JSON.parse(raw);
    if (!ids.includes(id)) {
      localStorage.setItem(INDEX, JSON.stringify([...ids, id]));
    }
  }

  function forget(id) {
    const raw = localStorage.getItem(INDEX);
    const ids = raw === null ? [] : JSON.parse(raw);
    localStorage.setItem(
      INDEX,
      JSON.stringify(ids.filter((item) => item !== id)),
    );
  }

  function fields() {
    const found = {};
    for (const label of document.querySelectorAll("label")) {
      const name = (label.textContent || "").trim();
      const control =
        label.control || label.querySelector("input, textarea, select");
      if (control && name) found[name] = control;
    }
    return found;
  }

  function editor() {
    return document.querySelector("[id^='keystatic-editor-content']");
  }

  function bodyText() {
    const node = editor();
    if (!node) return "";
    const text = node.innerText.replace(/\u00a0/g, " ").trim();
    if (text.startsWith("Start writing")) return "";
    return text;
  }

  function recordFromForm() {
    const current = fields();
    return {
      id: draftId(),
      collection: "notes",
      slug: current.Slug ? current.Slug.value : "",
      title: current.Title ? current.Title.value : "",
      description: current["Description*"] ? current["Description*"].value : "",
      body: bodyText(),
      tags: "",
      updatedAt: new Date().toISOString(),
    };
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("abindran-cms", 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(store)) {
          request.result.createObjectStore(store);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function idbPut(record) {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(store, "readwrite");
      tx.objectStore(store).put(record, record.id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function idbGet(id) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, "readonly");
      const request = tx.objectStore(store).get(id);
      request.onsuccess = () => resolve(request.result ?? null);
      request.onerror = () => reject(request.error);
    });
  }

  async function idbDelete(id) {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(store, "readwrite");
      tx.objectStore(store).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function clearDraft(id) {
    try {
      await idbDelete(id);
    } catch {
      void id;
    }
    try {
      localStorage.removeItem(storageKey(id));
      forget(id);
    } catch {
      void id;
    }
  }

  async function persist(record) {
    let indexed = true;
    try {
      await idbPut(record);
    } catch {
      indexed = false;
    }
    try {
      localStorage.setItem(storageKey(record.id), JSON.stringify(record));
      remember(record.id);
    } catch {
      if (!indexed) {
        status.textContent = "Draft was not saved.";
      }
      return;
    }
    if (!indexed && status.textContent === "Draft was not saved.") {
      status.textContent = "";
    }
  }

  async function stored() {
    const id = draftId();
    try {
      const record = await idbGet(id);
      if (record) return record;
    } catch {
      void id;
    }
    const raw = localStorage.getItem(storageKey(id));
    if (raw === null) return null;
    return JSON.parse(raw);
  }

  function paintPreview() {
    const current = fields();
    const title = current.Title ? current.Title.value : "";
    const alt = current["Alt text"] ? current["Alt text"].value : "";
    const source = document.querySelector("img[src^='blob:']");
    const heading = document.createElement("p");
    heading.textContent = title;
    const nodes = [heading];
    if (source) {
      const image = document.createElement("img");
      image.src = source.src;
      image.alt = alt;
      nodes.push(image);
    }
    preview.replaceChildren(...nodes);
  }

  function schedule() {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      const record = recordFromForm();
      if (record.body === "" && record.title === "") return;
      void persist(record);
    }, 300);
    paintPreview();
  }

  async function restore() {
    const node = editor();
    if (!node) return;
    const record = await stored();
    if (!record || record.body === "") return;
    if (node.innerText.trim() === record.body) {
      if (applied !== record.body) {
        applied = record.body;
        status.textContent = "Restored unsaved draft.";
      }
      return;
    }
    if (applied === record.body) return;
    node.textContent = record.body;
    applied = record.body;
    status.textContent = "Restored unsaved draft.";
  }

  async function publish() {
    status.textContent = "Publishing…";
    try {
      const save = document.querySelector("button[type='submit']");
      if (!save) {
        throw new Error("missing save");
      }
      const local =
        location.hostname === "127.0.0.1" || location.hostname === "localhost";
      const message = local ? "Saved locally." : "Committed.";
      sessionStorage.setItem("abindran-cms-status", message);
      save.click();
      await clearDraft(draftId());
      applied = "";
      status.textContent = message;
    } catch (error) {
      const message =
        "Publish failed. " + (error && error.message ? error.message : "error");
      sessionStorage.setItem("abindran-cms-status", message);
      status.textContent = message;
    }
  }

  top.addEventListener("click", () => {
    void publish();
  });
  bottom.addEventListener("click", () => {
    void publish();
  });
  discard.addEventListener("click", () => {
    const id = draftId();
    applied = "";
    const node = editor();
    if (node) node.textContent = "";
    for (const control of Object.values(fields())) control.value = "";
    sessionStorage.removeItem("abindran-cms-status");
    status.textContent = "";
    paintPreview();
    void clearDraft(id);
  });
  document.addEventListener("input", schedule);
  document.addEventListener("change", schedule);

  function mount() {
    if (document.body.querySelector("[data-cms-tools]")) return;
    const tools = document.createElement("div");
    tools.setAttribute("data-cms-tools", "");
    tools.append(top, preview, bottom, discard, status);
    const saved = sessionStorage.getItem("abindran-cms-status");
    if (saved) status.textContent = saved;
    document.body.prepend(tools);
  }

  mount();
  new MutationObserver((records) => {
    const internal = records.every((record) => {
      const target = record.target;
      return (
        target instanceof Element && target.closest("[data-cms-tools]") !== null
      );
    });
    if (internal) return;
    mount();
    paintPreview();
    void restore();
  }).observe(document.documentElement, { childList: true, subtree: true });
  window.setTimeout(() => {
    void restore();
  }, 300);
})();
