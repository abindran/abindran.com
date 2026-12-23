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
  const previews = document.createElement("section");
  previews.setAttribute("aria-label", "Previews");
  const companionField = document.createElement("textarea");
  companionField.setAttribute("aria-label", "Companion");
  companionField.rows = 3;
  companionField.placeholder = "Short hook for social posts";
  companionField.value = "";
  const store = "drafts";
  let platformResults = {};
  let resultsForId = location.pathname.replace(/\/+$/, "") || location.pathname;
  let resultsGeneration = 0;
  let timer = 0;
  let previewTimer = 0;
  let applied = "";
  let pauseDrafts = false;
  let restoring = false;
  let lastTags = "";
  let restorePass = "";

  const PLATFORMS = [
    {
      id: "devto",
      label: "Dev.to",
      button: "Cross-post",
      kind: "title",
      limit: 128,
      api: true,
    },
    {
      id: "hashnode",
      label: "Hashnode",
      button: "Cross-post",
      kind: "title",
      limit: 150,
      api: true,
    },
    {
      id: "medium",
      label: "Medium",
      button: "Copy",
      kind: "title",
      api: false,
    },
    {
      id: "x",
      label: "X",
      button: "Post",
      kind: "companion",
      limit: 280,
      api: true,
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      button: "Copy",
      kind: "companion",
      limit: 3000,
      api: false,
    },
    {
      id: "bluesky",
      label: "Bluesky",
      button: "Post",
      kind: "companion",
      limit: 300,
      graphemes: true,
      api: true,
    },
    {
      id: "reddit",
      label: "Reddit",
      button: "Copy",
      kind: "reddit",
      limit: 300,
      bodyLimit: 10000,
      api: false,
    },
    {
      id: "telegram",
      label: "Telegram",
      button: "Post",
      kind: "announcement",
      limit: 4096,
      api: true,
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      button: "Copy",
      kind: "announcement",
      api: false,
      share: true,
    },
  ];

  function csrfToken() {
    const match = document.cookie
      .split("; ")
      .find((part) => part.startsWith("abindran_csrf="));
    if (match) return match.slice("abindran_csrf=".length);
    const token = crypto.randomUUID().replace(/-/g, "");
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `abindran_csrf=${token}; path=/; SameSite=Strict${secure}`;
    return token;
  }

  function codePoints(text) {
    return Array.from(text).length;
  }

  function graphemes(text) {
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      return Array.from(
        new Intl.Segmenter("en", { granularity: "grapheme" }).segment(text),
      ).length;
    }
    return codePoints(text);
  }

  function communityAnnouncement(title, companion, canonical, tags) {
    const tokens = [];
    for (const tag of tags) {
      let slug = String(tag).trim();
      if (slug === "") continue;
      if (slug.startsWith("#")) slug = slug.slice(1);
      if (slug === "") continue;
      tokens.push("#" + slug);
    }
    const base = title + "\n\n" + companion + "\n\n" + canonical;
    if (tokens.length === 0) return base;
    return base + "\n\n" + tokens.join(" ");
  }

  function whatsappShareUrl(announcement) {
    return "https://wa.me/?text=" + encodeURIComponent(announcement);
  }

  function companionWithCanonical(companion, canonical) {
    return companion.includes(canonical)
      ? companion
      : `${companion}\n${canonical}`;
  }

  function slugValue(current) {
    const title = current.Title ? current.Title.value : "";
    const slug = labeledValue(current, ["Slug", "Slug*"]);
    return (
      slug ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") ||
      "entry"
    );
  }

  function chapterSlug(current) {
    const series = current.Series
      ? String(current.Series.value || "").trim()
      : "";
    const leaf = slugValue(current);
    if (leaf.includes("/")) return leaf;
    if (series) return `${series}/${leaf}`;
    return leaf;
  }

  function entrySlug(current) {
    return collectionFor() === "chapters"
      ? chapterSlug(current)
      : slugValue(current);
  }

  function tagRows() {
    const list = document.querySelector('[aria-label="Tags"]');
    if (!list) return [];
    return [...list.querySelectorAll('[role="row"]')].filter((row) => {
      const name = (row.getAttribute("aria-label") || "").trim();
      return name !== "" && row.querySelector("button") !== null;
    });
  }

  function tagsFromForm() {
    return tagRows()
      .map((row) => (row.getAttribute("aria-label") || "").trim())
      .filter(Boolean);
  }

  function syncTagsSchedule() {
    if (pauseDrafts || restoring) return;
    const tags = tagsFromForm().join(",");
    if (tags === lastTags) return;
    lastTags = tags;
    schedule();
  }

  let lastSameAs = "";
  let lastLinks = "";

  function syncSameAsSchedule() {
    if (pauseDrafts || restoring) return;
    if (collectionFor() !== "profile") return;
    const sameAs = JSON.stringify(sameAsFromForm());
    if (sameAs === lastSameAs) return;
    lastSameAs = sameAs;
    schedule();
  }

  function syncLinksSchedule() {
    if (pauseDrafts || restoring) return;
    if (collectionFor() !== "projects") return;
    const links = JSON.stringify(linksFromForm());
    if (links === lastLinks) return;
    lastLinks = links;
    schedule();
  }

  function tagsAddButton() {
    for (const group of document.querySelectorAll('[role="group"]')) {
      const labelId = group.getAttribute("aria-labelledby");
      const label = labelId ? document.getElementById(labelId) : null;
      if ((label?.textContent || "").trim() !== "Tags") continue;
      for (const button of group.querySelectorAll("button")) {
        if ((button.textContent || "").trim() === "Add") return button;
      }
    }
    return null;
  }

  function tagDialogInput() {
    const dialog = document.querySelector('[role="dialog"]');
    if (!dialog) return null;
    return dialog.querySelector('input[type="text"], textarea');
  }

  function waitFor(predicate, timeoutMs) {
    const limit = typeof timeoutMs === "number" ? timeoutMs : 5000;
    return new Promise((resolve) => {
      const started = Date.now();
      const tick = () => {
        if (predicate()) {
          resolve(true);
          return;
        }
        if (Date.now() - started >= limit) {
          resolve(false);
          return;
        }
        window.setTimeout(tick, 20);
      };
      tick();
    });
  }

  async function clearTags() {
    for (;;) {
      const rows = tagRows();
      if (rows.length === 0) return;
      const button = rows[0].querySelector("button");
      if (!button) return;
      const before = rows.length;
      button.click();
      const removed = await waitFor(() => tagRows().length < before);
      if (!removed) return;
    }
  }

  async function addTag(value) {
    const ready = await waitFor(() => tagsAddButton() !== null);
    if (!ready) return;
    const add = tagsAddButton();
    if (!add) return;
    const before = tagsFromForm().length;
    add.click();
    const opened = await waitFor(() => tagDialogInput() !== null);
    if (!opened) return;
    const input = tagDialogInput();
    if (!input) return;
    setControlValue(input, value);
    const submit = [
      ...document.querySelectorAll('[role="dialog"] button'),
    ].find(
      (button) =>
        (button.textContent || "").trim() === "Add" &&
        (button.getAttribute("type") === "submit" ||
          button.getAttribute("form") !== null),
    );
    if (!submit) return;
    submit.click();
    await waitFor(
      () =>
        tagsFromForm().includes(value) &&
        tagsFromForm().length > before &&
        tagDialogInput() === null,
    );
  }

  function canonicalFor(slug) {
    const path = location.pathname;
    if (path.includes("/collection/notes/")) {
      return `https://blog.abindran.com/notes/${slug || "entry"}/`;
    }
    if (path.includes("/collection/chapters/")) {
      return `https://blog.abindran.com/series/${slug || "entry"}/`;
    }
    return `https://blog.abindran.com/posts/${slug || "entry"}/`;
  }

  function collectionFor() {
    const path = location.pathname;
    if (/\/singleton\/profile(?:\/|$)/.test(path)) return "profile";
    if (path.includes("/collection/projects/")) return "projects";
    if (path.includes("/collection/notes/")) return "notes";
    if (path.includes("/collection/chapters/")) return "chapters";
    return "posts";
  }

  function groupLabelText(group) {
    const labelId = group.getAttribute("aria-labelledby");
    const label = labelId ? document.getElementById(labelId) : null;
    return (label?.textContent || "").trim();
  }

  function sameAsGroup() {
    for (const group of document.querySelectorAll('[role="group"]')) {
      if (groupLabelText(group) === "sameAs") return group;
    }
    return null;
  }

  function linksGroup() {
    for (const group of document.querySelectorAll('[role="group"]')) {
      const text = groupLabelText(group);
      if (text === "Links" || text === "Links*") return group;
    }
    return null;
  }

  const LINK_SEP = " · ";

  function sameAsRows() {
    const group = sameAsGroup();
    if (!group) return [];
    return [...group.querySelectorAll('[role="row"]')].filter((row) => {
      const name = (row.getAttribute("aria-label") || "").trim();
      return name !== "" && row.querySelector("button") !== null;
    });
  }

  function sameAsFromForm() {
    return sameAsRows()
      .map((row) => (row.getAttribute("aria-label") || "").trim())
      .filter(Boolean);
  }

  function linkRows() {
    const group = linksGroup();
    if (!group) return [];
    return [...group.querySelectorAll('[role="row"]')].filter((row) => {
      const name = (row.getAttribute("aria-label") || "").trim();
      return name !== "" && row.querySelector("button") !== null;
    });
  }

  function linksFromForm() {
    return linkRows()
      .map((row) => {
        const name = (row.getAttribute("aria-label") || "").trim();
        const index = name.indexOf(LINK_SEP);
        if (index === -1) return { label: name, href: "" };
        return {
          label: name.slice(0, index),
          href: name.slice(index + LINK_SEP.length),
        };
      })
      .filter((link) => link.label !== "" || link.href !== "");
  }

  function orderFromForm(current) {
    const raw = labeledValue(current, ["Order"]);
    if (raw === "") return null;
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
  }

  function wrapUrl(target, href) {
    target.replaceChildren();
    const parts = href.split(/(?=\/)/);
    for (const part of parts) {
      target.append(document.createTextNode(part));
      if (part.startsWith("/")) {
        target.append(document.createElement("wbr"));
      }
    }
  }

  function clearPlatformResults() {
    platformResults = {};
  }

  function bumpResultsGeneration() {
    resultsGeneration += 1;
    clearPlatformResults();
  }

  function syncResultsScope() {
    const id = draftId();
    if (id === resultsForId) return;
    resultsForId = id;
    companionField.value = "";
    bumpResultsGeneration();
    pauseDrafts = false;
  }

  function paintPreviews() {
    syncResultsScope();
    const current = fields();
    const title = current.Title ? current.Title.value : "";
    const slug = entrySlug(current);
    const canonical = canonicalFor(slug);
    const payloadCompanion = companionWithCanonical(
      companionField.value,
      canonical,
    );
    let drawer = previews.querySelector("details[data-cms-drawer='previews']");
    if (!(drawer instanceof HTMLDetailsElement)) {
      drawer = document.createElement("details");
      drawer.dataset.cmsDrawer = "previews";
      const summary = document.createElement("summary");
      summary.textContent = "Previews";
      drawer.append(summary, companionField);
      previews.replaceChildren(drawer);
    } else if (companionField.parentElement !== drawer) {
      drawer.append(companionField);
    }
    let list = drawer.querySelector("ul");
    if (!(list instanceof HTMLUListElement)) {
      list = document.createElement("ul");
      drawer.append(list);
    }
    const announcement = communityAnnouncement(
      title,
      companionField.value,
      canonical,
      tagsFromForm(),
    );
    const announcementCount = codePoints(announcement);
    const rows = [];
    for (const platform of PLATFORMS) {
      const row = document.createElement("li");
      row.dataset.platform = platform.id;
      const name = document.createElement("span");
      name.dataset.cmsField = "platform";
      name.textContent = platform.label;
      const count = document.createElement("span");
      count.dataset.cmsField = "count";
      let display = codePoints(title);
      let payload = display;
      if (platform.kind === "companion") {
        display = platform.graphemes
          ? graphemes(companionField.value)
          : codePoints(companionField.value);
        payload = platform.graphemes
          ? graphemes(payloadCompanion)
          : codePoints(payloadCompanion);
      } else if (platform.kind === "reddit") {
        display = codePoints(title);
        payload = display;
      } else if (platform.kind === "announcement") {
        display = announcementCount;
        payload = announcementCount;
      }
      const bodyOver =
        platform.kind === "reddit" &&
        codePoints(bodyText()) > platform.bodyLimit;
      const overLimit =
        (platform.limit !== undefined &&
          (platform.kind === "companion" || platform.kind === "announcement"
            ? payload > platform.limit
            : display > platform.limit)) ||
        bodyOver;
      count.textContent =
        platform.id === "medium" ||
        platform.id === "whatsapp" ||
        platform.limit === undefined
          ? String(display)
          : `${display}/${platform.limit}`;
      const url = document.createElement("span");
      url.dataset.cmsField = "url";
      wrapUrl(url, canonical);
      const nodes = [name, count, url];
      if (overLimit) {
        const warn = document.createElement("span");
        warn.dataset.cmsField = "warn";
        warn.textContent = "Over the limit";
        nodes.push(warn);
      }
      const actions = document.createElement("span");
      actions.dataset.cmsField = "actions";
      const action = document.createElement("button");
      action.type = "button";
      action.textContent = platform.button;
      const result = document.createElement("span");
      result.dataset.cmsField = "result";
      result.dataset.result = platform.id;
      if (platformResults[platform.id]) {
        result.textContent = platformResults[platform.id];
      }
      if (overLimit && platform.api) {
        action.disabled = true;
        action.dataset.locked = "1";
        const copy = document.createElement("button");
        copy.type = "button";
        copy.textContent = "Copy";
        copy.addEventListener("click", () => {
          void distribute(platform.id, copy);
        });
        actions.append(action, document.createTextNode(" "), copy);
      } else {
        action.addEventListener("click", () => {
          void distribute(platform.id, action);
        });
        actions.append(action);
      }
      if (platform.share) {
        const share = document.createElement("a");
        share.href = whatsappShareUrl(announcement);
        share.target = "_blank";
        share.rel = "noopener noreferrer";
        share.textContent = "Share";
        actions.append(document.createTextNode(" "), share);
      }
      nodes.push(actions, result);
      row.append(...nodes);
      rows.push(row);
    }
    list.replaceChildren(...rows);
  }

  function resultStillCurrent(requestId, requestGeneration) {
    return (
      requestId === resultsForId &&
      draftId() === requestId &&
      requestGeneration === resultsGeneration
    );
  }

  function showResult(platform, text, requestId, requestGeneration) {
    if (!resultStillCurrent(requestId, requestGeneration)) return;
    platformResults[platform] = text;
    const node = previews.querySelector(`[data-result="${platform}"]`);
    if (node) node.textContent = text;
  }

  async function distribute(platform, button) {
    const requestId = draftId();
    const requestGeneration = resultsGeneration;
    const current = fields();
    const title = current.Title ? current.Title.value : "";
    const token = csrfToken();
    window.clearTimeout(previewTimer);
    button.disabled = true;
    try {
      const response = await fetch(`/api/distribute/${platform}/`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-abindran-csrf": token,
        },
        body: JSON.stringify({
          collection: collectionFor(),
          slug: entrySlug(current),
          title: title || "Untitled",
          markdown: bodyText(),
          tags: tagsFromForm(),
          companion: companionField.value,
        }),
      });
      if (!resultStillCurrent(requestId, requestGeneration)) return;
      const data = await response.json();
      if (!resultStillCurrent(requestId, requestGeneration)) return;
      if (data.error === "over_limit") {
        showResult(platform, "Over the limit", requestId, requestGeneration);
        if (data.text) {
          try {
            await navigator.clipboard.writeText(data.text);
          } catch {
            void data;
          }
        }
      } else if (data.mode === "copy" || data.status === "copy") {
        showResult(platform, data.text || "copy", requestId, requestGeneration);
        if (data.text) {
          try {
            await navigator.clipboard.writeText(data.text);
          } catch {
            void data;
          }
        }
      } else if (data.status === "published") {
        showResult(
          platform,
          data.url || "published",
          requestId,
          requestGeneration,
        );
      } else if (data.status === "fallback") {
        showResult(
          platform,
          data.text || data.error || "fallback",
          requestId,
          requestGeneration,
        );
      } else {
        showResult(
          platform,
          data.error || String(response.status),
          requestId,
          requestGeneration,
        );
      }
    } catch (error) {
      showResult(
        platform,
        error && error.message ? error.message : "error",
        requestId,
        requestGeneration,
      );
    } finally {
      if (
        resultStillCurrent(requestId, requestGeneration) &&
        !button.dataset.locked
      ) {
        button.disabled = false;
      }
    }
  }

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

  function labeledValue(current, names) {
    for (const name of names) {
      if (current[name]) return String(current[name].value || "");
    }
    return "";
  }

  function recordFromForm() {
    const current = fields();
    const collection = collectionFor();
    const profile = collection === "profile";
    return {
      id: draftId(),
      collection,
      slug: profile ? "profile" : labeledValue(current, ["Slug", "Slug*"]),
      title: profile
        ? labeledValue(current, ["Name", "Name*"])
        : labeledValue(current, ["Title", "Title*"]),
      description: profile
        ? labeledValue(current, ["Bio"])
        : labeledValue(current, ["Description", "Description*"]),
      body: profile || collection === "projects" ? "" : bodyText(),
      tags: profile ? "" : tagsFromForm().join(","),
      role: profile ? labeledValue(current, ["Role or focus"]) : "",
      email: profile ? labeledValue(current, ["Email"]) : "",
      sameAs: profile ? JSON.stringify(sameAsFromForm()) : "[]",
      links: collection === "projects" ? JSON.stringify(linksFromForm()) : "[]",
      order: collection === "projects" ? orderFromForm(current) : null,
      updatedAt: new Date().toISOString(),
    };
  }

  function setControlValue(control, value) {
    if (!(
      control instanceof HTMLInputElement ||
      control instanceof HTMLTextAreaElement ||
      control instanceof HTMLSelectElement
    )) {
      return;
    }
    const proto =
      control instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : control instanceof HTMLSelectElement
          ? HTMLSelectElement.prototype
          : HTMLInputElement.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(proto, "value");
    if (descriptor && descriptor.set) {
      descriptor.set.call(control, value);
    } else {
      control.value = value;
    }
    control.dispatchEvent(new Event("input", { bubbles: true }));
    control.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function setLabeledValue(current, names, value) {
    for (const name of names) {
      if (!current[name]) continue;
      setControlValue(current[name], value);
      return;
    }
  }

  function setBodyText(text) {
    const node = editor();
    if (!node) return;
    node.focus();
    node.textContent = text;
    node.dispatchEvent(new InputEvent("input", { bubbles: true }));
  }

  async function setTags(tagsCsv) {
    const wanted = String(tagsCsv || "")
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    if (tagsFromForm().join(",") === wanted.join(",")) return;
    await clearTags();
    for (const tag of wanted) {
      await addTag(tag);
    }
  }

  function savedEntryStamp(current) {
    return labeledValue(current, ["Updated"]) || null;
  }

  function isBrowserDraftNewer(draftUpdatedAt, savedUpdatedAt) {
    if (
      savedUpdatedAt === null ||
      savedUpdatedAt === undefined ||
      savedUpdatedAt === ""
    ) {
      return true;
    }
    const draftMs = Date.parse(draftUpdatedAt);
    const savedMs = Date.parse(savedUpdatedAt);
    if (Number.isNaN(draftMs) || Number.isNaN(savedMs)) return true;
    return draftMs > savedMs;
  }

  function draftFingerprint(record) {
    return [
      record.collection,
      record.slug,
      record.title,
      record.description,
      record.body,
      record.tags,
      record.role || "",
      record.email || "",
      record.sameAs || "[]",
      record.links || "[]",
      record.order === null || record.order === undefined
        ? ""
        : String(record.order),
      record.updatedAt,
    ].join("\0");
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

  function schedulePreviews() {
    window.clearTimeout(previewTimer);
    previewTimer = window.setTimeout(() => {
      paintPreview();
      paintPreviews();
    }, 50);
  }

  function schedule() {
    if (pauseDrafts || restoring) {
      window.clearTimeout(timer);
      return;
    }
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (pauseDrafts || restoring) return;
      const record = recordFromForm();
      const collection = record.collection;
      if (collection === "profile") {
        if (
          record.title === "" &&
          record.description === "" &&
          record.role === "" &&
          record.email === "" &&
          record.sameAs === "[]"
        ) {
          return;
        }
      } else if (collection === "projects") {
        if (record.title === "" && record.description === "") return;
      } else if (record.body === "" && record.title === "") {
        return;
      }
      lastTags = record.tags || "";
      lastSameAs = record.sameAs || "[]";
      lastLinks = record.links || "[]";
      void persist(record);
    }, 300);
    schedulePreviews();
  }

  function recordMatchesForm(record) {
    const current = fields();
    const collection = record.collection || collectionFor();
    if (collection === "profile") {
      return (
        labeledValue(current, ["Name", "Name*"]) === (record.title || "") &&
        labeledValue(current, ["Bio"]) === (record.description || "") &&
        labeledValue(current, ["Role or focus"]) === (record.role || "") &&
        labeledValue(current, ["Email"]) === (record.email || "") &&
        JSON.stringify(sameAsFromForm()) === (record.sameAs || "[]")
      );
    }
    if (collection === "projects") {
      return (
        labeledValue(current, ["Title", "Title*"]) === (record.title || "") &&
        labeledValue(current, ["Slug", "Slug*"]) === (record.slug || "") &&
        labeledValue(current, ["Description", "Description*"]) ===
          (record.description || "") &&
        tagsFromForm().join(",") === (record.tags || "") &&
        JSON.stringify(linksFromForm()) === (record.links || "[]") &&
        orderFromForm(current) ===
          (record.order === undefined ? null : record.order)
      );
    }
    return (
      labeledValue(current, ["Title", "Title*"]) === (record.title || "") &&
      labeledValue(current, ["Slug", "Slug*"]) === (record.slug || "") &&
      labeledValue(current, ["Description", "Description*"]) ===
        (record.description || "") &&
      tagsFromForm().join(",") === (record.tags || "") &&
      bodyText() === (record.body || "")
    );
  }

  function arrayAddButton(groupName) {
    for (const group of document.querySelectorAll('[role="group"]')) {
      const text = groupLabelText(group);
      if (text !== groupName && text !== `${groupName}*`) continue;
      for (const button of group.querySelectorAll("button")) {
        if ((button.textContent || "").trim() === "Add") return button;
      }
    }
    return null;
  }

  async function clearSameAs() {
    for (;;) {
      const rows = sameAsRows();
      if (rows.length === 0) return;
      const button = rows[0].querySelector("button");
      if (!button) return;
      const before = rows.length;
      button.click();
      const removed = await waitFor(() => sameAsRows().length < before);
      if (!removed) return;
    }
  }

  async function addSameAs(value) {
    const ready = await waitFor(() => arrayAddButton("sameAs") !== null);
    if (!ready) return;
    const add = arrayAddButton("sameAs");
    if (!add) return;
    const before = sameAsFromForm().length;
    add.click();
    const opened = await waitFor(() => {
      const dialog = document.querySelector('[role="dialog"]');
      return (
        dialog !== null && dialog.querySelector("input, textarea") !== null
      );
    });
    if (!opened) return;
    const dialog = document.querySelector('[role="dialog"]');
    if (!dialog) return;
    const input = dialog.querySelector("input, textarea");
    if (!input) return;
    setControlValue(input, value);
    const submit = [...dialog.querySelectorAll("button")].find(
      (button) =>
        (button.textContent || "").trim() === "Add" &&
        (button.getAttribute("type") === "submit" ||
          button.getAttribute("form") !== null),
    );
    if (!submit) return;
    submit.click();
    await waitFor(
      () =>
        sameAsFromForm().includes(value) &&
        sameAsFromForm().length > before &&
        document.querySelector('[role="dialog"]') === null,
    );
  }

  async function setSameAs(urlsJson) {
    let urls = [];
    try {
      urls = JSON.parse(urlsJson || "[]");
    } catch {
      urls = [];
    }
    if (!Array.isArray(urls)) urls = [];
    const wanted = urls
      .map((entry) => String(entry || "").trim())
      .filter(Boolean);
    if (JSON.stringify(sameAsFromForm()) === JSON.stringify(wanted)) return;
    await clearSameAs();
    for (const url of wanted) {
      await addSameAs(url);
    }
  }

  async function clearLinks() {
    for (;;) {
      const rows = linkRows();
      if (rows.length === 0) return;
      const button = rows[0].querySelector("button");
      if (!button) return;
      const before = rows.length;
      button.click();
      const removed = await waitFor(() => linkRows().length < before);
      if (!removed) return;
    }
  }

  async function addLink(link) {
    const label = String(link.label || "").trim();
    const href = String(link.href || "").trim();
    if (label === "" && href === "") return;
    const ready = await waitFor(() => arrayAddButton("Links") !== null);
    if (!ready) return;
    const add = arrayAddButton("Links");
    if (!add) return;
    const before = linksFromForm().length;
    add.click();
    const opened = await waitFor(() => {
      const dialog = document.querySelector('[role="dialog"]');
      return (
        dialog !== null && dialog.querySelector("input, textarea") !== null
      );
    });
    if (!opened) return;
    const dialog = document.querySelector('[role="dialog"]');
    if (!dialog) return;
    const labelControl =
      [...dialog.querySelectorAll("label")]
        .map((node) => ({
          name: (node.textContent || "").trim(),
          control:
            node.control || node.querySelector("input, textarea, select"),
        }))
        .find(
          (entry) =>
            (entry.name === "Label" || entry.name === "Label*") &&
            entry.control,
        )?.control ?? null;
    const hrefControl =
      [...dialog.querySelectorAll("label")]
        .map((node) => ({
          name: (node.textContent || "").trim(),
          control:
            node.control || node.querySelector("input, textarea, select"),
        }))
        .find((entry) => entry.name === "Href" && entry.control)?.control ??
      null;
    if (labelControl) setControlValue(labelControl, label);
    if (hrefControl) setControlValue(hrefControl, href);
    const submit = [...dialog.querySelectorAll("button")].find(
      (button) =>
        (button.textContent || "").trim() === "Add" &&
        (button.getAttribute("type") === "submit" ||
          button.getAttribute("form") !== null),
    );
    if (!submit) return;
    submit.click();
    const mark = `${label}${LINK_SEP}${href}`;
    await waitFor(
      () =>
        linksFromForm().some(
          (entry) =>
            entry.label === label &&
            entry.href === href &&
            `${entry.label}${LINK_SEP}${entry.href}` === mark,
        ) &&
        linksFromForm().length > before &&
        document.querySelector('[role="dialog"]') === null,
    );
  }

  async function setLinks(linksJson) {
    let links = [];
    try {
      links = JSON.parse(linksJson || "[]");
    } catch {
      links = [];
    }
    if (!Array.isArray(links)) links = [];
    const wanted = links
      .map((entry) => ({
        label: String(entry?.label || "").trim(),
        href: String(entry?.href || "").trim(),
      }))
      .filter((entry) => entry.label !== "" || entry.href !== "");
    if (JSON.stringify(linksFromForm()) === JSON.stringify(wanted)) return;
    await clearLinks();
    for (const link of wanted) {
      await addLink(link);
    }
  }

  async function restore() {
    if (pauseDrafts || restoring) return;
    if (document.querySelector('[role="dialog"]')) return;
    const id = draftId();
    if (restorePass === id) return;
    const collection = collectionFor();
    const current = fields();
    if (collection === "profile") {
      if (!current.Name && !current["Name*"]) return;
    } else if (collection === "projects") {
      if (!current.Title && !current["Title*"]) return;
    } else {
      const node = editor();
      if (!node) return;
      if (!current.Title && !current["Title*"]) return;
    }
    const record = await stored();
    if (!record) {
      restorePass = id;
      return;
    }
    if (collection === "profile") {
      if (
        record.title === "" &&
        record.description === "" &&
        (record.role || "") === "" &&
        (record.email || "") === "" &&
        (record.sameAs || "[]") === "[]"
      ) {
        restorePass = id;
        return;
      }
    } else if (collection === "projects") {
      if (record.title === "" && record.description === "") {
        restorePass = id;
        return;
      }
    } else if (record.body === "" && record.title === "") {
      restorePass = id;
      return;
    }
    if (
      collection !== "profile" &&
      (record.title || "") !== "" &&
      !current.Title &&
      !current["Title*"]
    ) {
      return;
    }
    if (
      collection === "projects" &&
      (record.tags || "") !== "" &&
      document.querySelector('[aria-label="Tags"]') === null
    ) {
      return;
    }
    if (
      collection !== "profile" &&
      collection !== "projects" &&
      (record.tags || "") !== "" &&
      document.querySelector('[aria-label="Tags"]') === null
    ) {
      return;
    }
    if (!isBrowserDraftNewer(record.updatedAt, savedEntryStamp(current))) {
      restorePass = id;
      return;
    }
    const mark = draftFingerprint(record);
    if (recordMatchesForm(record)) {
      if (applied !== mark) {
        applied = mark;
        status.textContent = "Restored unsaved draft.";
      }
      lastTags = record.tags || "";
      lastSameAs = record.sameAs || "[]";
      lastLinks = record.links || "[]";
      restorePass = id;
      return;
    }
    if (applied === mark) {
      restorePass = id;
      return;
    }
    restoring = true;
    window.clearTimeout(timer);
    try {
      if (collection === "profile") {
        setLabeledValue(current, ["Name", "Name*"], record.title || "");
        setLabeledValue(current, ["Bio"], record.description || "");
        setLabeledValue(current, ["Role or focus"], record.role || "");
        setLabeledValue(current, ["Email"], record.email || "");
        await setSameAs(record.sameAs || "[]");
      } else if (collection === "projects") {
        setLabeledValue(current, ["Title", "Title*"], record.title || "");
        setLabeledValue(current, ["Slug", "Slug*"], record.slug || "");
        setLabeledValue(
          current,
          ["Description", "Description*"],
          record.description || "",
        );
        await setTags(record.tags || "");
        await setLinks(record.links || "[]");
        if (record.order !== null && record.order !== undefined) {
          setLabeledValue(current, ["Order"], String(record.order));
        }
      } else {
        setLabeledValue(current, ["Title", "Title*"], record.title || "");
        setLabeledValue(current, ["Slug", "Slug*"], record.slug || "");
        setLabeledValue(
          current,
          ["Description", "Description*"],
          record.description || "",
        );
        await setTags(record.tags || "");
        setBodyText(record.body || "");
      }
      if (!recordMatchesForm(record)) return;
      applied = mark;
      lastTags = record.tags || "";
      lastSameAs = record.sameAs || "[]";
      lastLinks = record.links || "[]";
      restorePass = id;
      status.textContent = "Restored unsaved draft.";
    } finally {
      restoring = false;
    }
  }

  function isCreateRoute() {
    return /\/collection\/(?:posts|notes|chapters|projects)\/create(?:\/|$)/.test(
      location.pathname,
    );
  }

  async function activateSave(save) {
    if (!isCreateRoute()) {
      save.click();
      return;
    }
    const started = Date.now();
    while (Date.now() - started < 8000) {
      save.click();
      const moved = await waitFor(() => !isCreateRoute(), 250);
      if (moved) return;
    }
    throw new Error("save ignored");
  }

  async function publish() {
    status.textContent = "Publishing…";
    pauseDrafts = true;
    window.clearTimeout(timer);
    try {
      const save = document.querySelector("button[type='submit']");
      if (!save) {
        throw new Error("missing save");
      }
      const local =
        location.hostname === "127.0.0.1" || location.hostname === "localhost";
      const message = local ? "Saved locally." : "Committed.";
      const id = draftId();
      sessionStorage.setItem("abindran-cms-status", message);
      await activateSave(save);
      await clearDraft(id);
      applied = "";
      status.textContent = message;
    } catch (error) {
      pauseDrafts = false;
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
    const itemRoute =
      /\/collection\/(?:posts|notes|chapters|projects)\/item(?:\/|$)/.test(
        location.pathname,
      ) || /\/singleton\/profile(?:\/|$)/.test(location.pathname);
    pauseDrafts = true;
    restoring = false;
    window.clearTimeout(timer);
    applied = "";
    lastTags = "";
    lastSameAs = "";
    lastLinks = "";
    restorePass = draftId();
    setBodyText("");
    for (const control of Object.values(fields())) {
      if (control instanceof HTMLInputElement && control.type === "checkbox") {
        if (control.checked) {
          control.click();
        }
        continue;
      }
      setControlValue(control, "");
    }
    companionField.value = "";
    resultsForId = id;
    bumpResultsGeneration();
    sessionStorage.removeItem("abindran-cms-status");
    status.textContent = "";
    paintPreview();
    paintPreviews();
    const finish = () => {
      if (itemRoute) {
        location.reload();
        return;
      }
      pauseDrafts = false;
    };
    if (itemRoute) {
      void Promise.all([clearDraft(id), clearSameAs()]).finally(finish);
      return;
    }
    void Promise.all([clearDraft(id), clearTags()]).finally(finish);
  });
  document.addEventListener("input", schedule);
  document.addEventListener("change", schedule);

  function isEntryEditorPath(pathname) {
    return (
      /\/collection\/(?:posts|notes|chapters|projects)\/(?:create|item)(?:\/|$)/.test(
        pathname,
      ) || /\/singleton\/profile(?:\/|$)/.test(pathname)
    );
  }

  function mount() {
    const active = isEntryEditorPath(location.pathname);
    const existing = document.body.querySelector("[data-cms-tools]");
    if (!active) {
      pauseDrafts = false;
      restorePass = "";
      applied = "";
      if (existing) existing.remove();
      return;
    }
    if (existing) return;
    restorePass = "";
    applied = "";
    status.textContent = "";
    const tools = document.createElement("div");
    tools.setAttribute("data-cms-tools", "");
    const actions = document.createElement("div");
    actions.dataset.cmsField = "publish-actions";
    actions.append(bottom, document.createTextNode(" "), discard);
    tools.append(top, preview, previews, actions, status);
    const saved = sessionStorage.getItem("abindran-cms-status");
    if (saved) status.textContent = saved;
    paintPreviews();
    document.body.prepend(tools);
  }

  companionField.addEventListener("input", () => {
    schedulePreviews();
  });

  let observerTimer = 0;

  mount();
  new MutationObserver((records) => {
    const internal = records.every((record) => {
      const target = record.target;
      return (
        target instanceof Element && target.closest("[data-cms-tools]") !== null
      );
    });
    if (internal) return;
    window.clearTimeout(observerTimer);
    observerTimer = window.setTimeout(() => {
      mount();
      if (!isEntryEditorPath(location.pathname) || pauseDrafts) return;
      schedulePreviews();
      syncTagsSchedule();
      syncSameAsSchedule();
      syncLinksSchedule();
      void restore();
    }, 50);
  }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("popstate", () => {
    mount();
  });
  window.setTimeout(() => {
    if (!isEntryEditorPath(location.pathname)) return;
    void restore();
  }, 300);
})();
