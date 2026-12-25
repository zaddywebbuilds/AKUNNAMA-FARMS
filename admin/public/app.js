/*
  Akunnama Farms, the administration dashboard.

  Plain modules, no framework and no build step, so this file is the whole
  thing and whoever looks after it next can read it. Written for a phone on
  a slow connection: everything loads in a handful of requests, and every
  slow action says what it is doing.
*/

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, kids = []) => {
  const node = Object.assign(document.createElement(tag), props);
  for (const kid of [].concat(kids)) if (kid) node.append(kid);
  return node;
};
/** An icon from the sprite at the top of the page. */
const icon = (name, size = 18) => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", size);
  svg.setAttribute("height", size);
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#i-${name}`);
  svg.append(use);
  return svg;
};

const state = {
  user: null,
  kdf: { iterations: 310000, version: 1 },
  screen: "overview",
  overview: null,
  pages: [],
  sections: [],
  page: "home",
  edited: {},          // sectionId -> values typed but not saved
  listings: [],
  categories: [],
  statuses: [],
  media: [],
  storage: null,
  library: [],
  libraryCategories: [],
  editing: null,
  pickedImage: null,
};

/* ------------------------------------------------------------------ *
 * talking to the server
 * ------------------------------------------------------------------ */

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { "content-type": "application/json" }),
      ...(options.headers || {}),
    },
  });
  let data = {};
  try { data = await response.json(); } catch { data = {}; }
  if (!response.ok) {
    const error = new Error(data.error || "Something went wrong. Try again.");
    error.status = response.status;
    throw error;
  }
  return data;
}

/* ------------------------------------------------------------------ *
 * passwords
 *
 * The stretching happens here rather than on the server, which has ten
 * milliseconds of processor time per request on the free plan. The salt is
 * the email address, so it differs per user without a round trip that
 * would reveal who has an account.
 * ------------------------------------------------------------------ */

async function derivePassword(email, password) {
  const encoder = new TextEncoder();
  const source = `akunnama-farms:v${state.kdf.version}:${email.trim().toLowerCase()}`;
  const salt = await crypto.subtle.digest("SHA-256", encoder.encode(source));
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: state.kdf.iterations, hash: "SHA-256" }, key, 256);
  let binary = "";
  for (const byte of new Uint8Array(bits)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/* ------------------------------------------------------------------ *
 * small helpers
 * ------------------------------------------------------------------ */

function say(target, kind, message) {
  const box = $(target);
  if (!box) return;
  box.innerHTML = "";
  if (!message) return;
  const p = el("p", { className: `note ${kind}`, textContent: message });
  box.append(p);
  if (kind === "ok") setTimeout(() => p.remove(), 6000);
}

const naira = (v) =>
  v === null || v === undefined || v === ""
    ? "On enquiry"
    : new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(v);

const when = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  if (mins < 60 * 24) return `${Math.round(mins / 60)} hr ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

function imageUrl(image) {
  if (!image) return "";
  if (image.kind === "upload") return image.url || image.src || "";
  if (image.kind === "site") return (window.SITE_URL || "") + image.src;
  const found = state.library.find((e) => e.id === image.id);
  return found ? found.thumb || found.src : "";
}

async function busy(button, label, work) {
  const original = button.textContent;
  button.disabled = true;
  button.textContent = label;
  try { return await work(); }
  finally { button.disabled = false; button.textContent = original; }
}

/* ------------------------------------------------------------------ *
 * signing in
 * ------------------------------------------------------------------ */

$("signin-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.submitter || event.target.querySelector("button");
  const email = $("email").value.trim().toLowerCase();
  const password = $("password").value;
  if (!email || !password) return say("signin-note", "bad", "Enter your email and password.");
  try {
    await busy(button, "Checking...", async () => {
      const dk = await derivePassword(email, password);
      const result = await api("/api/login", { method: "POST", body: JSON.stringify({ email, dk }) });
      state.user = result.user;
    });
    $("password").value = "";
    say("signin-note", "", "");
    await openDashboard();
  } catch (error) {
    say("signin-note", "bad", error.message);
  }
});

/* ------------------------------------------------------------------ *
 * getting back in
 *
 * There is no "we have sent you a link", because nothing here can send
 * mail. The recovery code does the same job without pretending: she keeps
 * it somewhere safe, and it sets a new password on its own.
 * ------------------------------------------------------------------ */

$("forgot-open").addEventListener("click", () => {
  $("signin-form").hidden = true;
  $("forgot-open").hidden = true;
  $("recover-form").hidden = false;
  $("r-email").value = $("email").value;
  say("signin-note", "", "");
  $("r-email").focus();
});

$("forgot-close").addEventListener("click", () => {
  $("recover-form").hidden = true;
  $("signin-form").hidden = false;
  $("forgot-open").hidden = false;
  say("recover-note", "", "");
});

$("recover-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.submitter || event.target.querySelector("button");
  const email = $("r-email").value.trim().toLowerCase();
  const code = $("r-code").value.trim();
  const password = $("r-next").value;
  if (!email || !code) return say("recover-note", "bad", "Fill in your email and the code.");
  if (password.length < 10) {
    return say("recover-note", "bad", "The new password needs to be at least 10 characters.");
  }
  try {
    const result = await busy(button, "Checking...", async () => {
      const next = await derivePassword(email, password);
      return api("/api/recover", { method: "POST", body: JSON.stringify({ email, code, next }) });
    });
    $("r-code").value = ""; $("r-next").value = "";
    showCode("recover-note", result.recoveryCode,
      "Password changed and you are signed in. Here is your new recovery code, shown once.");
    const me = await api("/api/me");
    state.user = me.user;
    setTimeout(() => openDashboard(), 12000);
  } catch (error) {
    say("recover-note", "bad", error.message);
  }
});

/** Shows a recovery code in a way that invites writing it down. */
function showCode(target, code, message) {
  const box = $(target);
  box.innerHTML = "";
  const note = el("div", { className: "note ok" });
  note.append(el("p", { style: "margin:0 0 .5rem", textContent: message }));
  note.append(el("code", {
    textContent: code,
    style: "display:block;font-size:1.15rem;font-weight:800;letter-spacing:.08em;" +
           "background:#fff;border:1.5px solid var(--line);border-radius:10px;" +
           "padding:.6rem .7rem;text-align:center;word-break:break-all",
  }));
  const copyButton = el("button", { className: "btn small", type: "button",
    textContent: "Copy it", style: "margin-top:.6rem" });
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code);
      copyButton.textContent = "Copied";
    } catch {
      copyButton.textContent = "Write it down by hand";
    }
  });
  note.append(copyButton);
  box.append(note);
}

$("new-code").addEventListener("click", async () => {
  if (!confirm("Make a new recovery code? The old one stops working straight away.")) return;
  try {
    const result = await busy($("new-code"), "Making...", () =>
      api("/api/recovery-code", { method: "POST" }));
    showCode("code-note", result.recoveryCode,
      "Your new recovery code. It is shown once, so write it down now.");
  } catch (error) {
    say("code-note", "bad", error.message);
  }
});

$("sign-out").addEventListener("click", async () => {
  await api("/api/logout", { method: "POST" }).catch(() => {});
  location.reload();
});

/* ------------------------------------------------------------------ *
 * the shell
 * ------------------------------------------------------------------ */

const SCREENS = [
  { id: "overview", label: "Overview", icon: "overview", title: "Overview",
    sub: "Everything at a glance, counted from your own records." },
  { id: "content", label: "Website Content", icon: "content", title: "Website Content",
    sub: "Manage and update the content on your farm website." },
  { id: "livestock", label: "Livestock", icon: "livestock", title: "Livestock",
    sub: "Add animals, change prices and mark what has sold." },
  { id: "enquiries", label: "Enquiries", icon: "enquiries", title: "Customer Enquiries",
    sub: "Everyone who has asked about an animal." },
  { id: "reservations", label: "Reservations", icon: "reservations", title: "Reservations",
    sub: "Animals held for a customer, and what has been paid." },
  { id: "media", label: "Media Library", icon: "media", title: "Media Library",
    sub: "Every photograph, and where each one is used." },
  { id: "settings", label: "Settings", icon: "settings", title: "Settings",
    sub: "Business details that appear across the website." },
];

function drawNav() {
  const nav = $("nav");
  nav.innerHTML = "";
  for (const s of SCREENS) {
    const button = el("button", { type: "button" }, [icon(s.icon), el("span", { textContent: s.label })]);
    if (s.id === state.screen) button.setAttribute("aria-current", "page");
    if (s.id === "enquiries" && state.overview?.enquiries?.new) {
      button.append(el("span", { className: "count", textContent: String(state.overview.enquiries.new) }));
    }
    button.addEventListener("click", () => go(s.id));
    nav.append(button);
  }
}

function go(id) {
  state.screen = id;
  const s = SCREENS.find((x) => x.id === id);
  $("screen-title").textContent = s.title;
  $("screen-sub").textContent = s.sub;
  for (const other of SCREENS) $(`screen-${other.id}`).hidden = other.id !== id;
  document.body.classList.remove("drawer");
  drawNav();
  drawTools();
  if (id === "overview") loadOverview().then(drawOverview);
  if (id === "content") drawContent();
  if (id === "livestock") drawListings();
  if (id === "media") drawMedia();
  if (id === "enquiries") $("enquiries-empty").textContent =
    "No enquiries are being recorded yet. The website's contact form still opens WhatsApp, so nothing reaches this list. Say the word and it can post here as well.";
  if (id === "reservations") $("reservations-empty").textContent =
    "No reservations yet. This is where an animal held for a customer, the deposit taken and the balance due will be kept.";
  if (id === "settings") $("settings-empty").textContent =
    "Business details are still held in the website's own files. Moving them here is the next piece of work.";
}

function drawTools() {
  const tools = $("screen-tools");
  tools.innerHTML = "";
  const siteUrl = window.SITE_URL || "https://akunnamafarms.com";

  const preview = el("a", { className: "btn", href: siteUrl, target: "_blank", rel: "noopener" },
    [icon("external"), el("span", { textContent: "Preview website" })]);
  tools.append(preview);

  if (state.screen === "content") {
    const save = el("button", { className: "btn primary", type: "button", id: "publish-all" },
      [icon("save"), el("span", { textContent: "Save Changes" })]);
    save.addEventListener("click", publishEverything);
    tools.append(save);
  }
  if (state.screen === "livestock") {
    const add = el("button", { className: "btn gold", type: "button" },
      [icon("plus"), el("span", { textContent: "Add an animal" })]);
    add.addEventListener("click", () => editListing(null));
    tools.append(add);
  }
  if (state.screen === "media") {
    const add = el("button", { className: "btn gold", type: "button" },
      [icon("upload"), el("span", { textContent: "Add a photo" })]);
    add.addEventListener("click", () => $("photo-input").click());
    tools.append(add);
  }
}

$("burger").addEventListener("click", () => document.body.classList.toggle("drawer"));
$("account-button").addEventListener("click", () => {
  $("account-who").textContent = `${state.user.name || "Signed in"} (${state.user.email})`;
  say("account-note", "", "");
  $("account-sheet").showModal();
});

async function openDashboard() {
  $("signin").hidden = true;
  $("app").hidden = false;
  $("who-name").textContent = state.user.name || "Farm Admin";
  $("who-email").textContent = state.user.email;
  await Promise.all([loadOverview(), loadContent(), loadListings(), loadMedia(), loadLibrary()]);
  go("overview");
}

/* ------------------------------------------------------------------ *
 * overview
 * ------------------------------------------------------------------ */

async function loadOverview() { state.overview = await api("/api/overview"); }

function drawOverview() {
  const o = state.overview;
  if (!o) return;
  const cards = [
    ["livestock", "Livestock listings", o.livestock.total, `${o.livestock.published} on the website`],
    ["shield", "Available", o.livestock.available, o.livestock.preorder ? `${o.livestock.preorder} on preorder` : "ready to sell"],
    ["calendar", "Reserved", o.livestock.reserved, "held for a customer"],
    ["price", "Sold", o.livestock.sold, "marked as gone"],
    ["enquiries", "New enquiries", o.enquiries.new, `${o.enquiries.total} in total`],
    ["reservations", "Pending reservations", o.reservations.pending, `${o.reservations.total} in total`],
  ];
  $("stats").innerHTML = "";
  for (const [ico, label, n, sub] of cards) {
    $("stats").append(el("div", { className: "stat" }, [
      el("div", { className: "top" }, [icon(ico, 17), el("span", { textContent: label })]),
      el("div", { className: "n", textContent: String(n) }),
      el("div", { className: "sub", textContent: sub }),
    ]));
  }

  const actions = [
    ["plus", "Add livestock", () => { go("livestock"); editListing(null); }],
    ["price", "Update prices", () => go("livestock")],
    ["upload", "Upload a photo", () => { go("media"); $("photo-input").click(); }],
    ["content", "Edit the website", () => go("content")],
    ["external", "View the website", () => window.open(window.SITE_URL || "https://akunnamafarms.com", "_blank", "noopener")],
  ];
  $("quick").innerHTML = "";
  for (const [ico, label, run] of actions) {
    const b = el("button", { type: "button" }, [icon(ico), el("span", { textContent: label })]);
    b.addEventListener("click", run);
    $("quick").append(b);
  }

  const feed = $("activity");
  feed.innerHTML = "";
  if (!o.activity.length) {
    feed.append(el("p", { className: "empty", textContent: "Nothing has been changed yet." }));
  }
  for (const a of o.activity) {
    feed.append(el("div", { className: "item" }, [
      el("span", { style: "flex:1", textContent: `${describe(a.action)} ${a.detail || ""}`.trim() }),
      el("span", { className: "when", textContent: when(a.at) }),
    ]));
  }

  if (o.content.unpublished) {
    say("banner", "info",
      `${o.content.unpublished} change${o.content.unpublished === 1 ? "" : "s"} saved but not yet on the website. Open Website Content and press Save Changes.`);
  }
}

const ACTIONS = {
  "listing.create": "Added", "listing.update": "Changed", "listing.delete": "Removed",
  "listing.reorder": "Reordered listings", "media.image": "Uploaded", "media.delete": "Deleted",
  "content.draft": "Saved a draft of", "content.publish": "Published",
  "content.hide": "Hid", "content.show": "Showed", "content.reorder": "Reordered sections on",
  "content.restore": "Restored", "content.discard": "Discarded the draft of",
};
const describe = (action) => ACTIONS[action] || action;

/* ------------------------------------------------------------------ *
 * website content
 * ------------------------------------------------------------------ */

async function loadContent() {
  const data = await api("/api/content");
  state.pages = data.pages;
  state.sections = data.sections;
}

const pageIcon = {
  home: "home", about: "person", livestock: "livestock", "fresh-meat": "meat",
  "bulk-orders": "box", delivery: "truck", keeping: "calendar", faqs: "question",
  contact: "phone", footer: "layers",
};

function drawContent() {
  const list = $("pagelist");
  list.innerHTML = "";
  state.pages.forEach((p, i) => {
    if (p.slug === "footer") list.append(el("div", { className: "rule" }));
    const b = el("button", { type: "button" },
      [icon(pageIcon[p.slug] || "layers", 17), el("span", { textContent: p.name })]);
    if (p.slug === state.page) b.setAttribute("aria-current", "true");
    b.addEventListener("click", () => { state.page = p.slug; drawContent(); });
    list.append(b);
  });

  const page = state.pages.find((p) => p.slug === state.page);
  $("editor-title").textContent = `Edit ${page ? page.name : "page"}`;
  $("editor-sub").textContent = `Update the content, sections and visibility of this page.`;

  const sections = state.sections.filter((s) => s.page === state.page);
  const host = $("editor");
  host.innerHTML = "";

  if (!sections.length) {
    host.append(el("div", { className: "card" }, el("div", { className: "card-body" },
      el("p", { className: "empty", textContent: "This page has nothing editable yet." }))));
    drawPreview();
    return;
  }

  // The first section gets a full form; the rest are listed with switches,
  // which is how the design lays it out and how she will mostly work: one
  // thing being edited, everything else to hand.
  const first = sections[0];
  host.append(sectionCard(first));

  if (sections.length > 1) {
    const rows = el("div", { className: "rows" });
    sections.slice(1).forEach((s) => rows.append(sectionRow(s)));
    host.append(el("div", { className: "card" }, [
      el("div", { className: "card-head" }, [icon("layers"), el("span", { className: "grow", textContent: `${page.name} sections` })]),
      el("div", { className: "card-body" }, [
        el("p", { className: "panel-sub", style: "margin-bottom:.6rem",
          textContent: "Choose which sections appear, edit their wording, and drag to reorder." }),
        rows,
      ]),
    ]));
  }
  drawPreview();
}

/** Values currently on screen for a section: typed, or draft, or published. */
function valuesOf(section) {
  return state.edited[section.id] ?? section.draft ?? section.values ?? {};
}

function sectionCard(section) {
  const values = valuesOf(section);
  const body = el("div", { className: "card-body" });

  const head = el("div", { className: "card-head" }, [
    icon(section.icon), el("span", { className: "grow", textContent: section.name }),
  ]);
  // Says plainly whether what is on screen is what the website is showing.
  const tag = el("span", { id: `tag-${section.id}` });
  const setTag = () => {
    const dirty = !!(state.edited[section.id] || section.draft);
    tag.className = dirty ? "tag draft" : "tag live";
    tag.textContent = dirty ? "Not published" : "Live";
  };
  setTag();
  section._setTag = setTag;
  head.append(tag);

  const grid = el("div", { className: "two" });
  const left = el("div");
  const right = el("div");

  for (const field of section.fields) {
    if (field.type === "image") { right.append(imageField(section, field, values)); continue; }
    left.append(textField(section, field, values));
  }
  grid.append(left, right.childNodes.length ? right : el("div"));
  body.append(grid);

  const tools = el("div", { style: "display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1.1rem" });

  const publish = el("button", { className: "btn primary", type: "button" },
    [icon("save"), el("span", { textContent: "Publish this section" })]);
  publish.addEventListener("click", () => publishSection(section, publish));

  const save = el("button", { className: "btn", type: "button", textContent: "Save as draft" });
  save.addEventListener("click", () => saveDraft(section, save));

  const history = el("button", { className: "btn", type: "button", title: "Earlier versions" },
    [icon("history")]);
  history.addEventListener("click", () => openHistory(section));

  tools.append(publish, save, history);

  if (section.draft) {
    const discard = el("button", { className: "btn danger", type: "button" },
      [icon("undo"), el("span", { textContent: "Discard draft" })]);
    discard.addEventListener("click", async () => {
      await api(`/api/content/${section.id}/discard`, { method: "POST" });
      delete state.edited[section.id];
      await loadContent(); drawContent();
      say("editor-note", "ok", "Draft thrown away. The website is unchanged.");
    });
    tools.append(discard);
  }
  body.append(tools);

  return el("div", { className: "card" }, [head, body]);
}

function textField(section, field, values) {
  const wrap = el("div", { className: "field" });
  const label = el("label", { htmlFor: `f-${section.id}-${field.key}` });
  label.append(document.createTextNode(field.label));
  if (field.required) label.append(el("span", { className: "req", textContent: " *" }));
  const counter = el("span", { className: "counter" });
  label.append(counter);
  if (field.hint) label.append(el("span", { className: "hint", textContent: field.hint }));
  wrap.append(label);

  const value = values[field.key] ?? "";
  const input = field.type === "textarea"
    ? el("textarea", { id: `f-${section.id}-${field.key}`, value })
    : el("input", { id: `f-${section.id}-${field.key}`, type: "text", value });
  if (field.max) input.maxLength = field.max;
  if (field.type === "link") input.placeholder = "/marketplace";

  const count = () => {
    if (!field.max) return;
    counter.textContent = `${input.value.length} / ${field.max}`;
    counter.classList.toggle("over", input.value.length >= field.max);
  };
  count();

  input.addEventListener("input", () => {
    const current = { ...valuesOf(section), [field.key]: input.value };
    state.edited[section.id] = current;
    count();
    section._setTag?.();
    drawPreview();
    markDirty();
  });

  wrap.append(input);
  return wrap;
}

function imageField(section, field, values) {
  const wrap = el("div", { className: "field imagebox" });
  const label = el("label", {}, document.createTextNode(field.label));
  if (field.hint) label.append(el("span", { className: "hint", textContent: field.hint }));
  wrap.append(label);

  const current = values[field.key] || null;
  const frame = el("div", { className: "frame" });
  const img = el("img", { alt: "" });
  if (current) img.src = imageUrl(current);
  frame.append(img);
  wrap.append(frame);

  const row = el("div", { className: "row" });
  const replace = el("button", { className: "btn small", type: "button" },
    [icon("upload", 15), el("span", { textContent: "Replace Image" })]);
  replace.addEventListener("click", () => {
    openPicker((picked) => {
      const next = { ...valuesOf(section), [field.key]: picked };
      state.edited[section.id] = next;
      drawContent();
      markDirty();
    });
  });
  row.append(replace);

  if (current && !field.required) {
    const remove = el("button", { className: "btn small danger", type: "button", title: "Remove" }, [icon("trash", 15)]);
    remove.addEventListener("click", () => {
      const next = { ...valuesOf(section), [field.key]: null };
      state.edited[section.id] = next;
      drawContent();
      markDirty();
    });
    row.append(remove);
  }
  wrap.append(row);
  wrap.append(el("p", { className: "note", style: "all:unset;display:block;font-size:.75rem;color:var(--muted);margin-top:.45rem",
    textContent: "Shown whole, never cropped, so any shape works." }));
  return wrap;
}

function sectionRow(section) {
  const row = el("div", { className: "srow", draggable: false });
  row.dataset.id = section.id;

  const grip = el("button", { className: "grip", type: "button", title: "Drag to reorder", "aria-label": "Reorder" }, [icon("grip", 15)]);
  grip.addEventListener("pointerdown", () => { row.draggable = true; });
  grip.addEventListener("pointerup", () => { row.draggable = false; });
  row.append(grip);

  row.append(el("span", { className: "ico" }, icon(section.icon, 19)));
  row.append(el("div", { className: "text" }, [
    el("b", { textContent: section.name }),
    el("span", { textContent: section.hint || "" }),
  ]));

  if (section.draft) row.append(el("span", { className: "tag draft", textContent: "Draft" }));

  const sw = el("label", { className: "switch", title: section.optional ? "Show on the website" : "This section cannot be hidden" });
  const box = el("input", { type: "checkbox", checked: section.visible });
  box.disabled = !section.optional;
  box.addEventListener("change", async () => {
    try {
      await api(`/api/content/${section.id}/visible`, {
        method: "POST", body: JSON.stringify({ visible: box.checked }),
      });
      section.visible = box.checked;
      drawPreview();
      say("editor-note", "ok", box.checked ? "Section shown. The website is updating." : "Section hidden. The website is updating.");
    } catch (error) {
      box.checked = !box.checked;
      say("editor-note", "bad", error.message);
    }
  });
  sw.append(box, el("i"));
  row.append(sw);

  const edit = el("button", { className: "btn small", type: "button" },
    [icon("edit", 15), el("span", { textContent: "Edit" })]);
  edit.addEventListener("click", () => {
    const sections = state.sections.filter((s) => s.page === state.page);
    const index = sections.indexOf(section);
    if (index > 0) {
      sections.splice(index, 1);
      sections.unshift(section);
      state.sections = state.sections.filter((s) => s.page !== state.page).concat(sections);
      drawContent();
      $("editor").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
  row.append(edit);

  row.addEventListener("dragstart", (e) => {
    row.classList.add("dragging");
    e.dataTransfer.setData("text/plain", section.id);
    e.dataTransfer.effectAllowed = "move";
  });
  row.addEventListener("dragend", () => { row.classList.remove("dragging"); row.draggable = false; });
  row.addEventListener("dragover", (e) => { e.preventDefault(); row.classList.add("over"); });
  row.addEventListener("dragleave", () => row.classList.remove("over"));
  row.addEventListener("drop", async (e) => {
    e.preventDefault();
    row.classList.remove("over");
    const movedId = e.dataTransfer.getData("text/plain");
    if (!movedId || movedId === section.id) return;
    const onPage = state.sections.filter((s) => s.page === state.page);
    const from = onPage.findIndex((s) => s.id === movedId);
    const to = onPage.findIndex((s) => s.id === section.id);
    if (from < 0 || to < 0) return;
    const [moved] = onPage.splice(from, 1);
    onPage.splice(to, 0, moved);
    state.sections = state.sections.filter((s) => s.page !== state.page).concat(onPage);
    drawContent();
    try {
      await api("/api/content/reorder", {
        method: "POST",
        body: JSON.stringify({ page: state.page, ids: onPage.map((s) => s.id) }),
      });
      say("editor-note", "ok", "Order saved. The website is updating.");
    } catch (error) {
      say("editor-note", "bad", error.message);
    }
  });

  return row;
}

function markDirty() {
  const button = $("publish-all");
  if (button) button.classList.add("gold");
}

async function saveDraft(section, button) {
  const values = valuesOf(section);
  try {
    await busy(button, "Saving...", () =>
      api(`/api/content/${section.id}`, { method: "PUT", body: JSON.stringify(values) }));
    delete state.edited[section.id];
    await loadContent();
    drawContent();
    say("editor-note", "ok", "Saved as a draft. The website still shows the old wording until you publish.");
  } catch (error) {
    say("editor-note", "bad", error.message);
  }
}

async function publishSection(section, button) {
  const values = valuesOf(section);
  try {
    const result = await busy(button, "Publishing...", () =>
      api(`/api/content/${section.id}/publish`, { method: "POST", body: JSON.stringify(values) }));
    delete state.edited[section.id];
    await loadContent();
    drawContent();
    say("editor-note", "ok", publishedMessage(result.site));
  } catch (error) {
    say("editor-note", "bad", error.message);
  }
}

async function publishEverything() {
  const sections = state.sections.filter((s) => state.edited[s.id] || s.draft);
  if (!sections.length) {
    say("editor-note", "info", "Nothing is waiting to be published.");
    return;
  }
  const button = $("publish-all");
  try {
    await busy(button, "Publishing...", async () => {
      for (const section of sections) {
        await api(`/api/content/${section.id}/publish`, {
          method: "POST", body: JSON.stringify(valuesOf(section)),
        });
        delete state.edited[section.id];
      }
    });
    await loadContent();
    drawContent();
    say("editor-note", "ok",
      `${sections.length} change${sections.length === 1 ? "" : "s"} published. The website is updating now.`);
  } catch (error) {
    say("editor-note", "bad", error.message);
  }
}

function publishedMessage(site) {
  if (!site) return "Published.";
  if (site.rebuild === "queued") return "Published. The website finishes updating in about two minutes.";
  if (site.rebuild === "cooling-down") return "Published. It goes out with your other recent changes shortly.";
  return "Published.";
}

async function openHistory(section) {
  const list = $("history-list");
  list.innerHTML = "<p class='empty'>Loading...</p>";
  $("history-sheet").showModal();
  try {
    const { history } = await api(`/api/content/${section.id}/history`);
    list.innerHTML = "";
    if (!history.length) {
      list.append(el("p", { className: "empty", textContent: "This section has not been changed yet." }));
      return;
    }
    for (const version of history) {
      const summary = Object.values(version.values).filter((v) => typeof v === "string" && v).join(" / ").slice(0, 110);
      const row = el("div", { className: "srow" }, [
        el("div", { className: "text" }, [
          el("b", { textContent: new Date(version.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) }),
          el("span", { textContent: summary || "(empty)" }),
        ]),
      ]);
      const put = el("button", { className: "btn small", type: "button", textContent: "Put this back" });
      put.addEventListener("click", async () => {
        await api(`/api/content/${section.id}/restore`, { method: "POST", body: JSON.stringify({ version: version.id }) });
        $("history-sheet").close();
        await loadContent(); drawContent();
        say("editor-note", "info", "Put back as a draft. Look it over, then publish it.");
      });
      row.append(put);
      list.append(row);
    }
  } catch (error) {
    list.innerHTML = "";
    list.append(el("p", { className: "note bad", textContent: error.message }));
  }
}

/* ------------------------------------------------------------------ *
 * the preview
 *
 * Draws what the page will look like from the values on screen, so an
 * unpublished change can be seen before anybody else sees it. It is a
 * fair likeness rather than the real page: same wording, same order, same
 * colours, drawn small.
 * ------------------------------------------------------------------ */

function drawPreview() {
  const host = $("preview");
  host.innerHTML = "";
  const sections = state.sections.filter((s) => s.page === state.page);

  const bar = el("div", { className: "bar" }, [
    el("img", { src: "/mark.svg", alt: "" }),
    el("nav", {}, ["Home", "About", "Livestock", "Marketplace", "Contact"].map((t) => el("span", { textContent: t }))),
  ]);
  host.append(bar);

  const dirty = sections.some((s) => state.edited[s.id] || s.draft);
  $("preview-note").textContent = dirty
    ? "Including changes you have not published"
    : "Matches the live website";

  for (const section of sections) {
    const v = valuesOf(section);
    if (!section.visible) continue;

    if (section.key === "hero") {
      const words = String(v.headline || "").trim().split(" ");
      const last = words.length > 1 ? words.pop() : "";
      const h = el("h2", {}, document.createTextNode(words.join(" ")));
      if (last) h.append(el("em", { textContent: last }));
      const left = el("div", {}, [
        h,
        el("p", { textContent: v.description || "" }),
        el("span", { className: "cta", textContent: v.ctaLabel || "" }),
      ]);
      const shot = el("div", { className: "shot" });
      const url = imageUrl(v.image);
      if (url) shot.append(el("img", { src: url, alt: "" }));
      host.append(el("div", { className: "hero" }, [left, shot]));
      continue;
    }

    const block = el("div", { className: "sec" });
    if (v.eyebrow) block.append(el("div", { className: "eyebrow", textContent: v.eyebrow }));
    if (v.title) block.append(el("h3", { textContent: v.title }));
    if (v.lede) block.append(el("p", { textContent: v.lede }));
    host.append(block);
  }
}

/* ------------------------------------------------------------------ *
 * livestock
 * ------------------------------------------------------------------ */

async function loadListings() {
  const data = await api("/api/listings");
  state.listings = data.listings;
  state.categories = data.categories;
  state.statuses = data.statuses;
}

function drawListings() {
  const host = $("listing-list");
  host.innerHTML = "";
  if (!state.listings.length) {
    host.append(el("div", { className: "card" }, el("div", { className: "card-body" },
      el("p", { className: "empty", textContent: "Nothing on the marketplace yet. Use Add an animal above." }))));
    return;
  }
  const rows = el("div", { className: "rows" });
  for (const l of state.listings) {
    const row = el("div", { className: "srow" });
    const img = el("img", { src: imageUrl(l.image), alt: "", loading: "lazy",
      style: "width:62px;height:62px;flex:none;border-radius:10px;object-fit:contain;background:var(--neutral)" });
    row.append(img);
    const tags = el("div", { style: "display:flex;gap:.35rem;flex-wrap:wrap;margin-top:.2rem" }, [
      el("span", { className: `tag ${l.status === "Sold" ? "" : "live"}`, textContent: l.status }),
      el("span", { className: "tag", textContent: l.category }),
    ]);
    if (l.hidden) tags.append(el("span", { className: "tag draft", textContent: "Draft" }));
    row.append(el("div", { className: "text" }, [
      el("b", { textContent: l.title }),
      el("span", { textContent: `${naira(l.price)}${l.priceNote ? " " + l.priceNote : ""}  ·  ${l.id}` }),
      tags,
    ]));
    const edit = el("button", { className: "btn small", type: "button" }, [icon("edit", 15), el("span", { textContent: "Edit" })]);
    edit.addEventListener("click", () => editListing(l));
    row.append(edit);
    rows.append(row);
  }
  host.append(el("div", { className: "card" }, [
    el("div", { className: "card-head" }, [icon("livestock"), el("span", { className: "grow", textContent: `${state.listings.length} listings` })]),
    el("div", { className: "card-body" }, rows),
  ]));
}

function fillSelect(select, values, chosen) {
  select.innerHTML = "";
  for (const v of values) {
    const o = el("option", { value: v, textContent: v });
    if (v === chosen) o.selected = true;
    select.append(o);
  }
}

function setPicked(image) {
  state.pickedImage = image;
  const preview = $("l-image-preview");
  const label = $("l-image-label");
  if (!image) { preview.removeAttribute("src"); label.textContent = "No picture chosen yet."; return; }
  preview.src = imageUrl(image);
  label.textContent = image.kind === "library" ? `From the website's photos (${image.id}).` : "One of your uploads.";
}

/**
 * The save button says what pressing it will actually do.
 *
 * Saving puts an animal straight onto the website; the draft tick is the
 * only thing that holds it back. A button marked only "Save" leaves that
 * to be guessed, and the guess that costs you is the wrong one.
 */
function updateSaveLabel() {
  const draft = $("l-hidden").checked;
  $("l-save").textContent = draft ? "Save as a draft" : "Save and put it on the website";
}

$("l-hidden").addEventListener("change", updateSaveLabel);

function editListing(listing) {
  state.editing = listing;
  say("listing-note", "", "");
  $("listing-sheet-title").textContent = listing ? "Change this animal" : "Add an animal";
  fillSelect($("l-category"), state.categories, listing?.category);
  fillSelect($("l-status"), state.statuses, listing?.status || "Available");
  $("l-title").value = listing?.title || "";
  $("l-price").value = listing?.price ?? "";
  $("l-price-note").value = listing?.priceNote || "";
  $("l-breed").value = listing?.breed || "";
  $("l-size").value = listing?.size || "";
  $("l-note").value = listing?.note || "";
  $("l-hidden").checked = !!listing?.hidden;
  updateSaveLabel();
  $("l-delete").hidden = !listing;
  setPicked(listing?.image || null);
  $("listing-sheet").showModal();
}

$("listing-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const priceRaw = $("l-price").value.replace(/[^\d]/g, "");
  const payload = {
    title: $("l-title").value, category: $("l-category").value, status: $("l-status").value,
    price: priceRaw === "" ? null : Number(priceRaw), priceNote: $("l-price-note").value,
    breed: $("l-breed").value, size: $("l-size").value, note: $("l-note").value,
    hidden: $("l-hidden").checked, image: state.pickedImage,
  };
  if (!payload.image) return say("listing-note", "bad", "Pick a picture for this animal.");
  try {
    const result = await busy($("l-save"), "Saving...", () =>
      state.editing
        ? api(`/api/listings/${state.editing.id}`, { method: "PUT", body: JSON.stringify(payload) })
        : api("/api/listings", { method: "POST", body: JSON.stringify(payload) }));
    await Promise.all([loadListings(), loadOverview()]);
    drawListings(); drawNav();
    $("listing-sheet").close();
    say("banner", "ok", publishedMessage(result.published));
  } catch (error) {
    say("listing-note", "bad", error.message);
  }
});

$("l-delete").addEventListener("click", async () => {
  if (!state.editing) return;
  if (!confirm(`Remove "${state.editing.title}" from the website? This cannot be undone.`)) return;
  try {
    const result = await busy($("l-delete"), "Removing...", () =>
      api(`/api/listings/${state.editing.id}`, { method: "DELETE" }));
    await Promise.all([loadListings(), loadOverview()]);
    drawListings(); drawNav();
    $("listing-sheet").close();
    say("banner", "ok", publishedMessage(result.published));
  } catch (error) {
    say("listing-note", "bad", error.message);
  }
});

/* ------------------------------------------------------------------ *
 * choosing a picture
 * ------------------------------------------------------------------ */

async function loadLibrary() {
  const data = await api("/api/library");
  state.library = data.library;
  state.libraryCategories = data.categories;
}

let pickerChoice = null;
let pickerDone = null;

$("choose-image").addEventListener("click", () => openPicker((picked) => setPicked(picked)));

function openPicker(done) {
  pickerDone = done;
  pickerChoice = null;
  fillSelect($("picker-category"), ["All", ...state.libraryCategories], "All");
  renderPicker();
  $("picker-sheet").showModal();
}

$("picker-source").addEventListener("change", renderPicker);
$("picker-category").addEventListener("change", renderPicker);

function renderPicker() {
  const source = $("picker-source").value;
  const category = $("picker-category").value;
  $("picker-category-field").hidden = source !== "library";
  const grid = $("picker-grid");
  grid.innerHTML = "";

  const items = source === "library"
    ? state.library.filter((e) => category === "All" || e.category === category)
        .map((e) => ({ key: e.id, src: e.thumb || e.src, image: { kind: "library", id: e.id } }))
    : state.media.filter((m) => m.kind === "image")
        .map((m) => ({ key: m.id, src: (m.srcset[0] || { file: m.src }).file,
          image: { kind: "upload", url: m.src, w: m.w, h: m.h, alt: m.alt, srcset: m.srcset } }));

  if (!items.length) {
    grid.append(el("p", { className: "empty", textContent: "Nothing here yet. Add a photo in the Media Library." }));
    return;
  }
  for (const item of items) {
    const b = el("button", { type: "button",
      style: "border:2px solid var(--line);border-radius:10px;background:#fff;padding:3px;aspect-ratio:1" });
    const chosen = pickerChoice && (
      (pickerChoice.kind === "library" && pickerChoice.id === item.key) ||
      (pickerChoice.kind === "upload" && pickerChoice.url === item.image.url));
    b.setAttribute("aria-pressed", String(!!chosen));
    if (chosen) b.style.borderColor = "var(--gold)";
    b.append(el("img", { src: item.src, alt: "", loading: "lazy",
      style: "width:100%;height:100%;object-fit:contain" }));
    b.addEventListener("click", () => { pickerChoice = item.image; renderPicker(); });
    grid.append(b);
  }
}

$("picker-use").addEventListener("click", () => {
  if (pickerChoice && pickerDone) pickerDone(pickerChoice);
  $("picker-sheet").close();
});

/* ------------------------------------------------------------------ *
 * the media library
 * ------------------------------------------------------------------ */

async function loadMedia() {
  const data = await api("/api/media");
  state.media = data.media;
  state.storage = data.storage;
}

function drawMedia() {
  const host = $("media-list");
  host.innerHTML = "";
  showStorage();
  if (!state.media.length) {
    host.append(el("div", { className: "card" }, el("div", { className: "card-body" },
      el("p", { className: "empty", textContent: "No uploads yet. Every photograph on the website so far came from the folder you sent." }))));
    return;
  }
  const grid = el("div", { style: "display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:.8rem" });
  for (const item of state.media) {
    const b = el("button", { type: "button",
      style: "border:1px solid var(--line);border-radius:12px;background:#fff;padding:.5rem;text-align:left" });
    b.append(el("img", { src: (item.srcset[0] || { file: item.src }).file, alt: "", loading: "lazy",
      style: "width:100%;aspect-ratio:1;object-fit:contain;background:var(--neutral);border-radius:8px" }));
    b.append(el("b", { style: "display:block;font-size:.82rem;margin-top:.4rem", textContent: item.title }));
    b.append(el("span", { style: "display:block;font-size:.73rem;color:var(--muted)",
      textContent: `${item.w} by ${item.h}` }));
    b.addEventListener("click", () => openMedia(item));
    grid.append(b);
  }
  host.append(grid);
}

function showStorage() {
  if (!state.storage) return;
  const usedMb = state.storage.usedBytes / (1024 * 1024);
  const limitMb = state.storage.limitBytes / (1024 * 1024);
  const left = Math.max(0, Math.floor((limitMb - usedMb) / 0.25));
  $("storage-note").textContent =
    `Using ${usedMb.toFixed(1)} MB of ${limitMb.toFixed(0)} MB. Room for roughly ${left.toLocaleString("en-GB")} more photos.`;
}

/**
 * Shrinks a photograph in the browser before it is sent.
 *
 * A phone camera file is several megabytes; what the website needs is three
 * WebP files of at most 1600 pixels. Doing it here means an upload over a
 * mobile connection is a few hundred kilobytes, and nothing has to resize
 * images on the server. The whole picture is always kept: nothing is
 * cropped, which is the rule the rest of the site follows.
 */
async function shrink(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const full = { w: bitmap.width, h: bitmap.height };
  const widths = [480, 960, 1600].filter((w) => w <= full.w);
  if (!widths.length) widths.push(full.w);
  const parts = [];
  for (const width of widths) {
    const height = Math.round((full.h / full.w) * width);
    const canvas = el("canvas", { width, height });
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise((r) => canvas.toBlob(r, "image/webp", 0.72));
    if (blob) parts.push({ width, blob });
  }
  bitmap.close();
  return { full, parts };
}

$("photo-input").addEventListener("change", async (event) => {
  const files = [...event.target.files];
  event.target.value = "";
  if (!files.length) return;
  let done = 0;
  for (const file of files) {
    const alt = prompt(`Describe this photo in a few words, for someone who cannot see it.\n\n(${file.name})`, "");
    if (alt === null) continue;
    if (!alt.trim()) { say("banner", "bad", "A photo needs a description. That one was skipped."); continue; }
    try {
      $("upload-progress").hidden = false;
      $("upload-text").textContent = `Preparing ${file.name}...`;
      const { full, parts } = await shrink(file);
      const form = new FormData();
      form.set("alt", alt.trim());
      form.set("title", alt.trim().slice(0, 60));
      form.set("w", String(full.w));
      form.set("h", String(full.h));
      form.set("widths", parts.map((p) => p.width).join(","));
      for (const part of parts) form.set(`w${part.width}`, part.blob, `w${part.width}.webp`);
      $("upload-text").textContent = `Sending ${file.name}...`;
      await api("/api/media/image", { method: "POST", body: form });
      done += 1;
    } catch (error) {
      say("banner", "bad", `${file.name}: ${error.message}`);
    }
  }
  $("upload-progress").hidden = true;
  await Promise.all([loadMedia(), loadOverview()]);
  drawMedia();
  if (done) say("banner", "ok", `${done} photo${done === 1 ? "" : "s"} added.`);
});

let openMediaItem = null;

function openMedia(item) {
  openMediaItem = item;
  say("media-note", "", "");
  const preview = $("media-preview");
  preview.innerHTML = "";
  preview.append(el("img", { src: item.src, alt: item.alt, style: "max-width:100%;border-radius:10px" }));
  const facts = $("media-facts");
  facts.innerHTML = "";
  const rows = [
    ["Description", item.alt],
    ["Added", new Date(item.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })],
    ["Size on screen", `${item.w} by ${item.h}`],
    ["Weight", `${Math.max(1, Math.round(item.bytes / 1024))} KB`],
  ];
  for (const [name, value] of rows) {
    facts.append(el("dt", { textContent: name, style: "font-weight:700" }));
    facts.append(el("dd", { textContent: value, style: "margin:0 0 .5rem" }));
  }
  $("media-sheet").showModal();
}

$("media-delete").addEventListener("click", async () => {
  if (!openMediaItem) return;
  if (!confirm("Delete this file? This cannot be undone.")) return;
  try {
    await busy($("media-delete"), "Deleting...", () =>
      api(`/api/media/${openMediaItem.id}`, { method: "DELETE" }));
    await Promise.all([loadMedia(), loadOverview()]);
    drawMedia();
    $("media-sheet").close();
    say("banner", "ok", "Deleted.");
  } catch (error) {
    say("media-note", "bad", error.message);
  }
});

/* ------------------------------------------------------------------ *
 * account
 * ------------------------------------------------------------------ */

$("password-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.submitter || event.target.querySelector("button");
  const currentPassword = $("p-current").value;
  const nextPassword = $("p-next").value;
  if (nextPassword.length < 10) {
    return say("account-note", "bad", "The new password needs to be at least 10 characters.");
  }
  try {
    await busy(button, "Changing...", async () => {
      const current = await derivePassword(state.user.email, currentPassword);
      const next = await derivePassword(state.user.email, nextPassword);
      await api("/api/password", { method: "POST", body: JSON.stringify({ current, next }) });
    });
    $("p-current").value = ""; $("p-next").value = "";
    say("account-note", "ok", "Password changed. Other devices have been signed out.");
  } catch (error) {
    say("account-note", "bad", error.message);
  }
});

/* ------------------------------------------------------------------ *
 * start
 * ------------------------------------------------------------------ */

(async function start() {
  try {
    state.kdf = await api("/api/kdf");
    if (state.kdf.siteUrl) window.SITE_URL = state.kdf.siteUrl;
  } catch { /* defaults will do */ }
  try {
    const me = await api("/api/me");
    if (me.user) { state.user = me.user; await openDashboard(); return; }
  } catch { /* not signed in */ }
  $("signin").hidden = false;
})();
