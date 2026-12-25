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
  enquiries: [], enquiryCounts: [], enquiryStatuses: [], enquirySources: [],
  enquiryFilter: "All",
  reservations: [], reservationStatuses: [], fulfilment: [], reservationFilter: "All",
  reviews: [], editingReview: null,
  settingGroups: [], settingValues: {}, users: [],
  priceModes: [], states: [], sexes: [], breeds: [],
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
  { id: "reviews", label: "Reviews", icon: "question", title: "Customer Reviews",
    sub: "Real words from real buyers, shown only with their permission." },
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
  if (id === "enquiries") loadEnquiries().then(drawEnquiries).catch(showFailure);
  if (id === "reservations") loadReservations().then(drawReservations).catch(showFailure);
  if (id === "reviews") loadReviews().then(drawReviews).catch(showFailure);
  if (id === "settings") loadSettings().then(drawSettings).catch(showFailure);
}

function showFailure(error) {
  say("banner", "bad", error.message);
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
  if (state.screen === "livestock") {
    const bulk = el("button", { className: "btn", type: "button" },
      [icon("price"), el("span", { textContent: "Change several prices" })]);
    bulk.addEventListener("click", openBulkPrice);
    tools.append(bulk);
  }
  if (state.screen === "enquiries") {
    const add = el("button", { className: "btn gold", type: "button" },
      [icon("plus"), el("span", { textContent: "Write one down" })]);
    add.addEventListener("click", () => {
      fillSelect($("e-source"), state.enquirySources || ["whatsapp"], "whatsapp");
      say("add-enquiry-note", "", "");
      $("add-enquiry-sheet").showModal();
    });
    tools.append(add);
  }
  if (state.screen === "reservations") {
    const add = el("button", { className: "btn gold", type: "button" },
      [icon("plus"), el("span", { textContent: "Hold an animal" })]);
    add.addEventListener("click", () => {
      const options = ["", ...state.listings.map((l) => l.id)];
      const select = $("r-listing");
      select.innerHTML = "";
      select.append(el("option", { value: "", textContent: "Not a specific listing" }));
      for (const l of state.listings) {
        select.append(el("option", { value: l.id, textContent: `${l.title} (${l.id})` }));
      }
      fillSelect($("r-fulfilment"), ["", ...(state.fulfilment || [])], "");
      say("add-reservation-note", "", "");
      $("add-reservation-sheet").showModal();
    });
    tools.append(add);
  }
  if (state.screen === "reviews") {
    const add = el("button", { className: "btn gold", type: "button" },
      [icon("plus"), el("span", { textContent: "Add a review" })]);
    add.addEventListener("click", () => editReview(null));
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
  host.append(seoCard(page));
  drawPreview();
}

/**
 * What this page says in a search result.
 *
 * The limits are Google's, and they are enforced rather than suggested,
 * because a title it cuts in half costs clicks and nobody can see that
 * happening from in here.
 */
function seoCard(page) {
  const body = el("div", { className: "card-body" });
  body.append(el("p", { className: "panel-sub", style: "margin-bottom:.9rem",
    textContent: "How this page appears in Google. Leave these empty to keep what the page already uses." }));

  const titleField = el("div", { className: "field" });
  const titleLabel = el("label", { textContent: "Search title" });
  const titleCount = el("span", { className: "counter" });
  titleLabel.append(titleCount);
  titleLabel.append(el("span", { className: "hint", textContent: "Google shows about 60 characters." }));
  const title = el("input", { type: "text", maxLength: 70, value: page.seo_title ?? "" });
  const countTitle = () => {
    titleCount.textContent = `${title.value.length} / 60`;
    titleCount.classList.toggle("over", title.value.length > 60);
  };
  title.addEventListener("input", countTitle);
  countTitle();
  titleField.append(titleLabel, title);

  const descField = el("div", { className: "field" });
  const descLabel = el("label", { textContent: "Search description" });
  const descCount = el("span", { className: "counter" });
  descLabel.append(descCount);
  descLabel.append(el("span", { className: "hint", textContent: "Between 70 and 160 characters." }));
  const desc = el("textarea", { maxLength: 180, value: page.seo_description ?? "" });
  const countDesc = () => {
    descCount.textContent = `${desc.value.length} / 160`;
    descCount.classList.toggle("over", desc.value.length > 160 || (desc.value.length > 0 && desc.value.length < 70));
  };
  desc.addEventListener("input", countDesc);
  countDesc();
  descField.append(descLabel, desc);

  const hideField = el("div", { className: "field" });
  const hideLabel = el("label", { style: "display:flex;gap:.6rem;align-items:center" });
  const hide = el("input", { type: "checkbox", checked: !!page.noindex,
    style: "width:22px;height:22px;min-height:0" });
  hideLabel.append(hide, el("span", { textContent: "Keep this page out of Google" }));
  hideField.append(hideLabel);

  const save = el("button", { className: "btn", type: "button", textContent: "Save the search wording",
    style: "width:100%" });
  save.addEventListener("click", async () => {
    try {
      const result = await busy(save, "Saving...", () =>
        api(`/api/seo/${page.slug}`, { method: "POST", body: JSON.stringify({
          seoTitle: title.value, seoDescription: desc.value, noindex: hide.checked }) }));
      page.seo_title = title.value;
      page.seo_description = desc.value;
      page.noindex = hide.checked ? 1 : 0;
      say("editor-note", "ok", publishedMessage(result.site));
    } catch (error) {
      say("editor-note", "bad", error.message);
    }
  });

  body.append(titleField, descField, hideField, save);
  return el("div", { className: "card" }, [
    el("div", { className: "card-head" }, [icon("search"),
      el("span", { className: "grow", textContent: "Finding this page on Google" })]),
    body,
  ]);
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
  state.states = data.states;
  state.priceModes = data.priceModes;
  state.sexes = data.sexes;
  state.breeds = data.breeds;
}

/** "₦180,000", "From ₦180,000", "₦180,000 to ₦220,000", "On enquiry". */
function priceLabel(l) {
  if (!l.priceMode || l.priceMode === "quote" || l.price === null) return "On enquiry";
  const base = naira(l.price);
  if (l.priceMode === "from") return `From ${base}`;
  if (l.priceMode === "range" && l.priceMax) return `${base} to ${naira(l.priceMax)}`;
  return base;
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
    if (l.state === "draft") tags.append(el("span", { className: "tag draft", textContent: "Draft" }));
    if (l.state === "archived") tags.append(el("span", { className: "tag", textContent: "Archived" }));
    if (l.featured) tags.append(el("span", { className: "tag live", textContent: "Featured" }));
    if (l.reserved > 0) {
      tags.append(el("span", { className: "tag", textContent: `${l.reserved} reserved` }));
    }
    row.append(el("div", { className: "text" }, [
      el("b", { textContent: l.title }),
      el("span", { textContent: `${priceLabel(l)}${l.priceNote ? " " + l.priceNote : ""}  ·  ${l.id}` }),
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


/** Plain words for each way of pricing an animal. */
const PRICE_MODE_WORDS = {
  quote: "On enquiry, no price shown",
  fixed: "One fixed price",
  from: "A starting price, shown as \"From\"",
  range: "A range, from one price to another",
};

function fillPriceModes(select, chosen) {
  select.innerHTML = "";
  for (const mode of state.priceModes || ["quote", "fixed", "from", "range"]) {
    const o = el("option", { value: mode, textContent: PRICE_MODE_WORDS[mode] ?? mode });
    if (mode === chosen) o.selected = true;
    select.append(o);
  }
}

/** Only shows the price boxes the chosen method actually needs. */
function syncPriceFields() {
  const mode = $("l-price-mode").value;
  $("l-price-field").hidden = mode === "quote";
  $("l-price-max-field").hidden = mode !== "range";
  $("l-price-reason-field").hidden = !state.editing || mode === "quote";
}

$("l-price-mode").addEventListener("change", syncPriceFields);

function editListing(listing) {
  state.editing = listing;
  say("listing-note", "", "");
  $("listing-sheet-title").textContent = listing ? "Change this animal" : "Add an animal";
  fillSelect($("l-category"), state.categories, listing?.category);
  fillSelect($("l-status"), state.statuses, listing?.status || "Available");
  fillSelect($("l-sex"), state.sexes || ["", "Male", "Female", "Mixed"], listing?.sex || "");
  fillPriceModes($("l-price-mode"), listing?.priceMode || "quote");
  $("l-title").value = listing?.title || "";
  $("l-price").value = listing?.price ?? "";
  $("l-price-max").value = listing?.priceMax ?? "";
  $("l-price-note").value = listing?.priceNote || "";
  $("l-price-reason").value = "";
  $("l-breed").value = listing?.breed || "";
  $("l-size").value = listing?.size || "";
  $("l-age").value = listing?.age || "";
  $("l-weight").value = listing?.weight || "";
  $("l-quantity").value = listing?.quantity ? String(listing.quantity) : "";
  $("l-note").value = listing?.note || "";
  $("l-featured").checked = !!listing?.featured;
  $("l-hidden").checked = listing?.state === "draft";
  syncPriceFields();

  // Breeds already used for this kind of animal, offered as suggestions.
  const list = $("breed-list");
  list.innerHTML = "";
  for (const b of state.breeds || []) {
    list.append(el("option", { value: b.name }));
  }

  updateSaveLabel();
  $("l-delete").hidden = !listing || state.user.role !== "owner";
  $("l-history").hidden = !listing;
  $("l-archive").hidden = !listing;
  if (listing) {
    $("l-archive").textContent = listing.state === "archived" ? "Bring it back" : "Archive";
  }
  setPicked(listing?.image || null);
  $("listing-sheet").showModal();
}

/** Everything the form is saying, in the shape the server expects. */
function listingPayload(overrides = {}) {
  const priceRaw = $("l-price").value.replace(/[^\d]/g, "");
  const maxRaw = $("l-price-max").value.replace(/[^\d]/g, "");
  const quantityRaw = $("l-quantity").value.replace(/[^\d]/g, "");
  const archived = state.editing?.state === "archived" && !overrides.unarchive;
  return {
    title: $("l-title").value,
    category: $("l-category").value,
    status: $("l-status").value,
    priceMode: $("l-price-mode").value,
    price: priceRaw === "" ? null : Number(priceRaw),
    priceMax: maxRaw === "" ? null : Number(maxRaw),
    priceNote: $("l-price-note").value,
    priceReason: $("l-price-reason").value,
    breed: $("l-breed").value,
    size: $("l-size").value,
    sex: $("l-sex").value,
    age: $("l-age").value,
    weight: $("l-weight").value,
    quantity: quantityRaw === "" ? "" : Number(quantityRaw),
    note: $("l-note").value,
    featured: $("l-featured").checked,
    image: state.pickedImage,
    state: overrides.state
      ?? (archived ? "archived" : $("l-hidden").checked ? "draft" : "published"),
    ...overrides,
  };
}

$("l-archive").addEventListener("click", async () => {
  if (!state.editing) return;
  const bringBack = state.editing.state === "archived";
  try {
    const result = await busy($("l-archive"), bringBack ? "Restoring..." : "Archiving...", () =>
      api(`/api/listings/${state.editing.id}`, { method: "PUT",
        body: JSON.stringify(listingPayload({
          state: bringBack ? "draft" : "archived", unarchive: bringBack })) }));
    await Promise.all([loadListings(), loadOverview()]);
    drawListings(); drawNav();
    $("listing-sheet").close();
    say("banner", "ok", bringBack
      ? "Brought back as a draft. Publish it when you are ready."
      : "Archived. It is off the website but still on your records.");
  } catch (error) {
    say("listing-note", "bad", error.message);
  }
});

$("l-history").addEventListener("click", async () => {
  if (!state.editing) return;
  const list = $("price-history-list");
  list.innerHTML = "<p class='empty'>Loading...</p>";
  $("price-history-sheet").showModal();
  try {
    const { history } = await api(`/api/listings/${state.editing.id}/price-history`);
    list.innerHTML = "";
    if (!history.length) {
      list.append(el("p", { className: "empty", textContent: "This price has never been changed." }));
      return;
    }
    for (const h of history) {
      const was = h.old_mode
        ? priceLabel({ priceMode: h.old_mode, price: h.old_price, priceMax: h.old_price_max })
        : "nothing";
      const now = priceLabel({ priceMode: h.new_mode, price: h.new_price, priceMax: h.new_price_max });
      list.append(el("div", { className: "srow" }, el("div", { className: "text" }, [
        el("b", { textContent: `${was} to ${now}` }),
        el("span", { textContent: [
          new Date(h.at).toLocaleString("en-GB", { day:"numeric", month:"short", year:"numeric" }),
          h.email, h.note,
        ].filter(Boolean).join("  ·  ") }),
      ])));
    }
  } catch (error) {
    list.innerHTML = "";
    list.append(el("p", { className: "note bad", textContent: error.message }));
  }
});

/* ---- several prices at once ---- */

function openBulkPrice() {
  say("bulk-note", "", "");
  fillPriceModes($("b-mode"), "fixed");
  $("b-max-field").hidden = true;
  const list = $("bulk-list");
  list.innerHTML = "";
  for (const l of state.listings) {
    const label = el("label", { style: "display:flex;gap:.55rem;align-items:center;padding:.3rem 0" });
    const box = el("input", { type: "checkbox", value: l.id,
      style: "width:20px;height:20px;min-height:0" });
    label.append(box, el("span", { textContent: `${l.title} — ${priceLabel(l)}` }));
    list.append(label);
  }
  $("bulk-price-sheet").showModal();
}

$("b-mode").addEventListener("change", () => {
  $("b-max-field").hidden = $("b-mode").value !== "range";
});

$("bulk-apply").addEventListener("click", async () => {
  const ids = [...$("bulk-list").querySelectorAll("input:checked")].map((i) => i.value);
  if (!ids.length) return say("bulk-note", "bad", "Tick at least one animal.");
  try {
    const result = await busy($("bulk-apply"), "Changing...", () =>
      api("/api/listings/bulk-price", { method: "POST", body: JSON.stringify({
        ids, priceMode: $("b-mode").value, price: $("b-price").value,
        priceMax: $("b-max").value, priceReason: $("b-reason").value }) }));
    $("bulk-price-sheet").close();
    await Promise.all([loadListings(), loadOverview()]);
    drawListings();
    say("banner", "ok", result.changed
      ? `${result.changed} price${result.changed === 1 ? "" : "s"} changed. ${publishedMessage(result.published)}`
      : "Those already had that price.");
  } catch (error) {
    say("bulk-note", "bad", error.message);
  }
});

$("listing-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = listingPayload();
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
      textContent: item.usedIn?.length
        ? `Used in ${item.usedIn.length} place${item.usedIn.length === 1 ? "" : "s"}`
        : "Not used anywhere yet" }));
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
      try {
        await api("/api/media/image", { method: "POST", body: form });
      } catch (error) {
        // The same photograph is already here. She is told, and can go
        // ahead anyway, because sometimes a near duplicate is wanted.
        if (error.status !== 409) throw error;
        if (!confirm(`${error.message}\n\nAdd it again anyway?`)) continue;
        form.set("anyway", "yes");
        await api("/api/media/image", { method: "POST", body: form });
      }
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
    ["Added", new Date(item.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })],
    ["Size on screen", `${item.w} by ${item.h}`],
    ["Weight", `${Math.max(1, Math.round(item.bytes / 1024))} KB`],
    ["Used in", item.usedIn?.length ? item.usedIn.join(", ") : "nothing yet"],
  ];
  for (const [name, value] of rows) {
    facts.append(el("dt", { textContent: name, style: "font-weight:700" }));
    facts.append(el("dd", { textContent: value, style: "margin:0 0 .5rem" }));
  }

  // The words that go with it, which can be changed after the fact.
  const altField = el("div", { className: "field" });
  const altLabel = el("label", { textContent: "Description" });
  altLabel.append(el("span", { className: "hint",
    textContent: "For anyone who cannot see the picture, and for Google." }));
  const alt = el("textarea", { maxLength: 300, value: item.alt });
  altField.append(altLabel, alt);

  const capField = el("div", { className: "field" });
  const capLabel = el("label", { textContent: "Caption" });
  capLabel.append(el("span", { className: "hint", textContent: "Optional, shown beneath the picture." }));
  const caption = el("input", { type: "text", maxLength: 300, value: item.caption ?? "" });
  capField.append(capLabel, caption);

  const save = el("button", { className: "btn primary", type: "button",
    textContent: "Save these words", style: "width:100%;margin-bottom:.6rem" });
  save.addEventListener("click", async () => {
    try {
      await busy(save, "Saving...", () => api(`/api/media/${item.id}`, { method: "PUT",
        body: JSON.stringify({ alt: alt.value, caption: caption.value,
          title: alt.value.slice(0, 60), category: item.category }) }));
      await loadMedia();
      drawMedia();
      say("media-note", "ok", "Saved.");
    } catch (error) { say("media-note", "bad", error.message); }
  });

  const extra = $("media-extra");
  extra.innerHTML = "";
  extra.append(altField, capField, save);

  $("media-delete").hidden = state.user.role !== "owner";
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

/* ================================================================== *
 * enquiries
 *
 * Everyone who has asked about an animal. The website posts a copy of
 * every form here; anything that arrived by phone or in person is typed
 * in and marked as such, so the source of each record is honest.
 * ================================================================== */

async function loadEnquiries(status = state.enquiryFilter) {
  const data = await api(`/api/enquiries?status=${encodeURIComponent(status || "All")}`);
  state.enquiries = data.enquiries;
  state.enquiryCounts = data.counts;
  state.enquiryStatuses = data.statuses;
  state.enquirySources = data.sources;
}

const STATUS_TONE = {
  New: "draft", Contacted: "", Quoted: "", "Awaiting payment": "draft",
  Confirmed: "live", Completed: "live", Cancelled: "",
  Held: "draft", "Deposit paid": "draft", "Paid in full": "live",
};

function drawEnquiries() {
  const counts = new Map((state.enquiryCounts || []).map((c) => [c.status, c.n]));
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  const filters = $("enquiry-filters");
  filters.innerHTML = "";
  for (const name of ["All", ...(state.enquiryStatuses || [])]) {
    const b = el("button", { type: "button" }, el("span", { textContent: name }));
    const n = name === "All" ? total : counts.get(name) ?? 0;
    b.append(el("span", { className: "n", textContent: String(n) }));
    b.setAttribute("aria-pressed", String((state.enquiryFilter || "All") === name));
    b.addEventListener("click", async () => {
      state.enquiryFilter = name;
      await loadEnquiries(name);
      drawEnquiries();
    });
    filters.append(b);
  }

  const host = $("enquiry-list");
  host.innerHTML = "";
  if (!state.enquiries.length) {
    host.append(el("div", { className: "card" }, el("div", { className: "card-body" },
      el("p", { className: "empty", textContent:
        state.enquiryFilter && state.enquiryFilter !== "All"
          ? "Nothing with that status."
          : "No enquiries yet. Every message sent through the website's forms will appear here." }))));
    return;
  }

  const rows = el("div", { className: "rows" });
  for (const e of state.enquiries) {
    const row = el("div", { className: "srow" });
    row.append(el("span", { className: "ico" }, icon("enquiries", 19)));
    const tags = el("div", { style: "display:flex;gap:.35rem;flex-wrap:wrap;margin-top:.25rem" }, [
      el("span", { className: `tag ${STATUS_TONE[e.status] ?? ""}`, textContent: e.status }),
      el("span", { className: "tag", textContent: e.source }),
    ]);
    row.append(el("div", { className: "text" }, [
      el("b", { textContent: e.name }),
      el("span", { textContent: [e.phone, e.interest].filter(Boolean).join("  ·  ") || e.email }),
      tags,
    ]));
    row.append(el("span", { className: "when", style: "color:var(--muted);font-size:.78rem",
      textContent: when(e.createdAt) }));
    const open = el("button", { className: "btn small", type: "button", textContent: "Open" });
    open.addEventListener("click", () => openEnquiry(e.id));
    row.append(open);
    rows.append(row);
  }
  host.append(el("div", { className: "card" }, [
    el("div", { className: "card-head" }, [icon("enquiries"),
      el("span", { className: "grow", textContent: `${state.enquiries.length} shown` })]),
    el("div", { className: "card-body" }, rows),
  ]));
}

async function openEnquiry(id) {
  const box = $("enquiry-detail");
  box.innerHTML = "<p class='empty'>Loading...</p>";
  say("enquiry-note", "", "");
  $("enquiry-sheet").showModal();
  try {
    const { enquiry, notes } = await api(`/api/enquiries/${id}`);
    $("enquiry-sheet-title").textContent = enquiry.name;
    box.innerHTML = "";

    const facts = el("dl", { className: "facts" });
    const rows = [
      ["Phone", enquiry.phone], ["Email", enquiry.email],
      ["Wants", enquiry.interest], ["How many", enquiry.quantity],
      ["Budget", enquiry.budget], ["When", enquiry.wantedFor],
      ["Going to", enquiry.destination],
      ["Came by", enquiry.source],
      ["Received", new Date(enquiry.createdAt).toLocaleString("en-GB",
        { day:"numeric", month:"long", hour:"2-digit", minute:"2-digit" })],
    ].filter(([, v]) => v);
    for (const [k, v] of rows) {
      facts.append(el("dt", { textContent: k }), el("dd", { textContent: v }));
    }
    box.append(facts);

    if (enquiry.message) {
      box.append(el("p", { style: "white-space:pre-wrap;background:var(--neutral);padding:.8rem;border-radius:10px;font-size:.9rem",
        textContent: enquiry.message }));
    }

    // Reaching the customer, from whatever they gave us.
    const reach = el("div", { style: "display:flex;gap:.5rem;flex-wrap:wrap;margin:1rem 0" });
    if (enquiry.phone) {
      const digits = enquiry.phone.replace(/[^\d]/g, "").replace(/^0/, "234");
      reach.append(el("a", { className: "btn small", href: `https://wa.me/${digits}`,
        target: "_blank", rel: "noopener", textContent: "WhatsApp them" }));
      reach.append(el("a", { className: "btn small", href: `tel:${enquiry.phone.replace(/\s/g, "")}`,
        textContent: "Call them" }));
    }
    if (enquiry.email) {
      reach.append(el("a", { className: "btn small", href: `mailto:${enquiry.email}`,
        textContent: "Email them" }));
    }
    if (reach.childNodes.length) box.append(reach);

    const statusField = el("div", { className: "field" }, [
      el("label", { textContent: "Where this has got to" }),
    ]);
    const select = el("select");
    fillSelect(select, state.enquiryStatuses, enquiry.status);
    select.addEventListener("change", async () => {
      try {
        await api(`/api/enquiries/${id}/status`, { method: "POST",
          body: JSON.stringify({ status: select.value }) });
        await Promise.all([loadEnquiries(), loadOverview()]);
        drawEnquiries(); drawNav();
        say("enquiry-note", "ok", "Saved.");
      } catch (error) { say("enquiry-note", "bad", error.message); }
    });
    statusField.append(select);
    box.append(statusField);

    box.append(el("p", { style: "font-weight:800;margin:1rem 0 .5rem", textContent: "Notes" }));
    const list = el("div", { className: "rows" });
    if (!notes.length) {
      list.append(el("p", { className: "empty", style: "padding:1rem", textContent: "Nothing written yet." }));
    }
    for (const n of notes) {
      list.append(el("div", { className: "srow" }, el("div", { className: "text" }, [
        el("span", { style: "white-space:pre-wrap", textContent: n.note }),
        el("span", { textContent: `${n.email}  ·  ${when(n.at)}` }),
      ])));
    }
    box.append(list);

    const noteField = el("textarea", { placeholder: "What happened, what was agreed...", maxLength: 1200 });
    const addNote = el("button", { className: "btn", type: "button", textContent: "Add this note",
      style: "width:100%;margin-top:.5rem" });
    addNote.addEventListener("click", async () => {
      if (!noteField.value.trim()) return;
      try {
        await busy(addNote, "Saving...", () => api(`/api/enquiries/${id}/note`,
          { method: "POST", body: JSON.stringify({ note: noteField.value }) }));
        openEnquiry(id);
      } catch (error) { say("enquiry-note", "bad", error.message); }
    });
    box.append(el("div", { className: "field", style: "margin-top:.8rem" }, [noteField, addNote]));
  } catch (error) {
    box.innerHTML = "";
    box.append(el("p", { className: "note bad", textContent: error.message }));
  }
}

$("add-enquiry-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.submitter || event.target.querySelector("button");
  const payload = {
    name: $("e-name").value, source: $("e-source").value, phone: $("e-phone").value,
    email: $("e-email").value, interest: $("e-interest").value,
    quantity: $("e-quantity").value, budget: $("e-budget").value,
    wantedFor: $("e-wanted").value, destination: $("e-destination").value,
    message: $("e-message").value,
  };
  try {
    await busy(button, "Saving...", () => api("/api/enquiries",
      { method: "POST", body: JSON.stringify(payload) }));
    for (const id of ["e-name","e-phone","e-email","e-interest","e-quantity","e-budget","e-wanted","e-destination","e-message"]) {
      $(id).value = "";
    }
    $("add-enquiry-sheet").close();
    await Promise.all([loadEnquiries(), loadOverview()]);
    drawEnquiries(); drawNav();
    say("banner", "ok", "Enquiry written down.");
  } catch (error) {
    say("add-enquiry-note", "bad", error.message);
  }
});

/* ================================================================== *
 * reservations
 * ================================================================== */

async function loadReservations(status = state.reservationFilter) {
  const data = await api(`/api/reservations?status=${encodeURIComponent(status || "All")}`);
  state.reservations = data.reservations;
  state.reservationStatuses = data.statuses;
  state.fulfilment = data.fulfilment;
}

function drawReservations() {
  const filters = $("reservation-filters");
  filters.innerHTML = "";
  for (const name of ["All", ...(state.reservationStatuses || [])]) {
    const b = el("button", { type: "button", textContent: name });
    b.setAttribute("aria-pressed", String((state.reservationFilter || "All") === name));
    b.addEventListener("click", async () => {
      state.reservationFilter = name;
      await loadReservations(name);
      drawReservations();
    });
    filters.append(b);
  }

  const host = $("reservation-list");
  host.innerHTML = "";
  if (!state.reservations.length) {
    host.append(el("div", { className: "card" }, el("div", { className: "card-body" },
      el("p", { className: "empty", textContent:
        "Nothing held at the moment. Use the button above when you agree to keep an animal for somebody." }))));
    return;
  }

  const rows = el("div", { className: "rows" });
  for (const r of state.reservations) {
    const row = el("div", { className: "srow" });
    row.append(el("span", { className: "ico" }, icon("reservations", 19)));
    const money = r.agreedPrice === null
      ? "No price agreed"
      : `${naira(r.agreedPrice)} agreed  ·  ${naira(r.paid)} paid  ·  ${naira(r.outstanding)} left`;
    row.append(el("div", { className: "text" }, [
      el("b", { textContent: `${r.customerName}${r.listingTitle ? " — " + r.listingTitle : ""}` }),
      el("span", { textContent: money }),
      el("div", { style: "margin-top:.25rem" },
        el("span", { className: `tag ${STATUS_TONE[r.status] ?? ""}`, textContent: r.status })),
    ]));
    if (r.dueOn) {
      row.append(el("span", { style: "color:var(--muted);font-size:.78rem;white-space:nowrap",
        textContent: new Date(r.dueOn).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) }));
    }
    const open = el("button", { className: "btn small", type: "button", textContent: "Open" });
    open.addEventListener("click", () => openReservation(r.id));
    row.append(open);
    rows.append(row);
  }
  host.append(el("div", { className: "card" }, [
    el("div", { className: "card-head" }, [icon("reservations"),
      el("span", { className: "grow", textContent: `${state.reservations.length} shown` })]),
    el("div", { className: "card-body" }, rows),
  ]));
}

async function openReservation(id) {
  const box = $("reservation-detail");
  box.innerHTML = "<p class='empty'>Loading...</p>";
  say("reservation-note", "", "");
  $("reservation-sheet").showModal();
  try {
    const { reservation: r, payments } = await api(`/api/reservations/${id}`);
    $("reservation-sheet-title").textContent = r.customerName;
    box.innerHTML = "";

    const facts = el("dl", { className: "facts" });
    for (const [k, v] of [
      ["Phone", r.customerPhone], ["Animal", r.listingTitle],
      ["How many", r.quantity > 1 ? String(r.quantity) : ""],
      ["Agreed", r.agreedPrice === null ? "Not agreed" : naira(r.agreedPrice)],
      ["Paid so far", naira(r.paid)],
      ["Still owing", r.outstanding === null ? "Not known" : naira(r.outstanding)],
      ["Reserved on", r.reservedOn], ["Due", r.dueOn], ["How", r.fulfilment],
    ].filter(([, v]) => v)) {
      facts.append(el("dt", { textContent: k }), el("dd", { textContent: v }));
    }
    box.append(facts);
    if (r.notes) {
      box.append(el("p", { style: "white-space:pre-wrap;background:var(--neutral);padding:.8rem;border-radius:10px;font-size:.9rem",
        textContent: r.notes }));
    }

    const statusField = el("div", { className: "field", style: "margin-top:1rem" },
      el("label", { textContent: "Where this has got to" }));
    const select = el("select");
    fillSelect(select, state.reservationStatuses, r.status);
    select.addEventListener("change", async () => {
      try {
        await api(`/api/reservations/${id}/status`, { method: "POST",
          body: JSON.stringify({ status: select.value }) });
        await Promise.all([loadReservations(), loadListings(), loadOverview()]);
        drawReservations(); drawNav();
        say("reservation-note", "ok",
          select.value === "Completed"
            ? "Marked complete, and the animal is now shown as sold."
            : "Saved.");
      } catch (error) { say("reservation-note", "bad", error.message); }
    });
    statusField.append(select);
    box.append(statusField);

    box.append(el("p", { style: "font-weight:800;margin:1rem 0 .5rem", textContent: "Money received" }));
    box.append(el("p", { className: "panel-sub", style: "margin-bottom:.6rem",
      textContent: "Nothing here talks to a bank. Record a payment only once you have seen it arrive." }));
    const list = el("div", { className: "rows" });
    if (!payments.length) {
      list.append(el("p", { className: "empty", style: "padding:1rem", textContent: "Nothing received yet." }));
    }
    for (const p of payments) {
      list.append(el("div", { className: "srow" }, el("div", { className: "text" }, [
        el("b", { textContent: `${naira(p.amount)}${p.method ? " by " + p.method : ""}` }),
        el("span", { textContent: [p.at, p.reference, `recorded by ${p.recorded_by}`].filter(Boolean).join("  ·  ") }),
      ])));
    }
    box.append(list);

    const amount = el("input", { type: "text", inputMode: "numeric", placeholder: "Amount in naira", maxLength: 12 });
    const method = el("input", { type: "text", placeholder: "Bank transfer, cash...", maxLength: 60 });
    const reference = el("input", { type: "text", placeholder: "Reference, if any", maxLength: 120 });
    const record = el("button", { className: "btn primary", type: "button",
      textContent: "Record this payment", style: "width:100%;margin-top:.5rem" });
    record.addEventListener("click", async () => {
      if (!amount.value.trim()) return say("reservation-note", "bad", "How much was received?");
      try {
        await busy(record, "Recording...", () => api(`/api/reservations/${id}/payment`,
          { method: "POST", body: JSON.stringify({
            amount: amount.value, method: method.value, reference: reference.value }) }));
        await loadReservations();
        drawReservations();
        openReservation(id);
      } catch (error) { say("reservation-note", "bad", error.message); }
    });
    box.append(el("div", { className: "two", style: "margin-top:.8rem" }, [
      el("div", { className: "field" }, [el("label", { textContent: "Amount" }), amount]),
      el("div", { className: "field" }, [el("label", { textContent: "How it was paid" }), method]),
    ]));
    box.append(el("div", { className: "field" }, [el("label", { textContent: "Reference" }), reference]));
    box.append(record);
  } catch (error) {
    box.innerHTML = "";
    box.append(el("p", { className: "note bad", textContent: error.message }));
  }
}

$("add-reservation-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.submitter || event.target.querySelector("button");
  const payload = {
    customerName: $("r-name").value, customerPhone: $("r-phone").value,
    listingId: $("r-listing").value, quantity: $("r-quantity").value,
    agreedPrice: $("r-price").value, dueOn: $("r-due").value,
    fulfilment: $("r-fulfilment").value, notes: $("r-notes").value,
  };
  try {
    await busy(button, "Holding...", () => api("/api/reservations",
      { method: "POST", body: JSON.stringify(payload) }));
    $("add-reservation-sheet").close();
    for (const id of ["r-name","r-phone","r-price","r-due","r-notes"]) $(id).value = "";
    $("r-quantity").value = "1";
    await Promise.all([loadReservations(), loadListings(), loadOverview()]);
    drawReservations(); drawNav();
    say("banner", "ok", "Held for them.");
  } catch (error) {
    say("add-reservation-note", "bad", error.message);
  }
});

/* ================================================================== *
 * customer reviews
 *
 * Nothing here invents one, and nothing is published without somebody
 * confirming the customer agreed to it being shown.
 * ================================================================== */

async function loadReviews() {
  state.reviews = (await api("/api/testimonials")).testimonials;
}

function drawReviews() {
  const host = $("review-list");
  host.innerHTML = "";
  const rows = el("div", { className: "rows" });

  if (!state.reviews.length) {
    rows.append(el("p", { className: "empty", textContent:
      "No reviews yet. Written feedback from a happy buyer, or a screenshot of a message they are happy for you to use, is the strongest thing you can put on the website." }));
  }
  for (const r of state.reviews) {
    const row = el("div", { className: "srow" });
    row.append(el("span", { className: "ico" }, icon("question", 19)));
    const tags = el("div", { style: "display:flex;gap:.35rem;margin-top:.25rem" });
    tags.append(el("span", { className: `tag ${r.published ? "live" : "draft"}`,
      textContent: r.published ? "On the website" : "Not shown" }));
    if (!r.consent) tags.append(el("span", { className: "tag", textContent: "No permission yet" }));
    if (r.rating) tags.append(el("span", { className: "tag", textContent: `${r.rating} out of 5` }));
    row.append(el("div", { className: "text" }, [
      el("b", { textContent: `${r.name}${r.place ? ", " + r.place : ""}` }),
      el("span", { textContent: r.words.slice(0, 90) + (r.words.length > 90 ? "..." : "") }),
      tags,
    ]));
    const edit = el("button", { className: "btn small", type: "button" },
      [icon("edit", 15), el("span", { textContent: "Edit" })]);
    edit.addEventListener("click", () => editReview(r));
    row.append(edit);
    rows.append(row);
  }

  host.append(el("div", { className: "card" }, [
    el("div", { className: "card-head" }, [icon("question"),
      el("span", { className: "grow", textContent: "What customers have said" })]),
    el("div", { className: "card-body" }, rows),
  ]));
}

function editReview(review) {
  state.editingReview = review;
  say("review-note", "", "");
  $("review-sheet-title").textContent = review ? "Change this review" : "Add a review";
  $("v-name").value = review?.name || "";
  $("v-place").value = review?.place || "";
  $("v-words").value = review?.words || "";
  $("v-rating").value = review?.rating ? String(review.rating) : "";
  $("v-consent").checked = !!review?.consent;
  $("v-published").checked = !!review?.published;
  $("v-delete").hidden = !review;
  $("review-sheet").showModal();
}

$("review-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.submitter || event.target.querySelector("button");
  const payload = {
    name: $("v-name").value, place: $("v-place").value, words: $("v-words").value,
    rating: $("v-rating").value, consent: $("v-consent").checked,
    published: $("v-published").checked,
  };
  try {
    await busy(button, "Saving...", () =>
      state.editingReview
        ? api(`/api/testimonials/${state.editingReview.id}`, { method: "PUT", body: JSON.stringify(payload) })
        : api("/api/testimonials", { method: "POST", body: JSON.stringify(payload) }));
    $("review-sheet").close();
    await loadReviews();
    drawReviews();
    say("banner", "ok", "Saved.");
  } catch (error) {
    say("review-note", "bad", error.message);
  }
});

$("v-delete").addEventListener("click", async () => {
  if (!state.editingReview) return;
  if (!confirm("Delete this review? This cannot be undone.")) return;
  try {
    await busy($("v-delete"), "Deleting...", () =>
      api(`/api/testimonials/${state.editingReview.id}`, { method: "DELETE" }));
    $("review-sheet").close();
    await loadReviews();
    drawReviews();
    say("banner", "ok", "Deleted.");
  } catch (error) {
    say("review-note", "bad", error.message);
  }
});

/* ================================================================== *
 * settings, and who can sign in
 * ================================================================== */

async function loadSettings() {
  if (state.user.role !== "owner") return;
  const [settings, users] = await Promise.all([api("/api/settings"), api("/api/users")]);
  state.settingGroups = settings.groups;
  state.settingValues = settings.values;
  state.users = users.users;
}

function drawSettings() {
  const host = $("settings-body");
  host.innerHTML = "";

  if (state.user.role !== "owner") {
    host.append(el("div", { className: "card" }, el("div", { className: "card-body" },
      el("p", { className: "empty", textContent:
        "The business details and the accounts are the owner's to change." }))));
    return;
  }

  const edited = {};
  for (const group of state.settingGroups || []) {
    const body = el("div", { className: "card-body" });
    for (const field of group.fields) {
      const key = `${group.key}.${field.key}`;
      const wrap = el("div", { className: "field" });
      const label = el("label", { htmlFor: `s-${key}`, textContent: field.label });
      if (field.private) {
        label.append(el("span", { className: "tag draft", style: "margin-left:.4rem",
          textContent: "Never on the website" }));
      }
      if (field.hint) label.append(el("span", { className: "hint", textContent: field.hint }));
      wrap.append(label);

      const value = state.settingValues[key] ?? "";
      const input = field.type === "textarea" || field.type === "list"
        ? el("textarea", { id: `s-${key}`, value })
        : el("input", { id: `s-${key}`, type: "text", value,
            inputMode: field.type === "tel" ? "tel" : field.type === "email" ? "email" : "text" });
      if (field.max) input.maxLength = field.max;
      input.addEventListener("input", () => { edited[key] = input.value; });
      wrap.append(input);
      body.append(wrap);
    }

    const save = el("button", { className: "btn primary", type: "button",
      textContent: "Save these", style: "width:100%;margin-top:.4rem" });
    save.addEventListener("click", async () => {
      if (!Object.keys(edited).length) return say("settings-note", "info", "Nothing has changed.");
      try {
        const result = await busy(save, "Saving...", () =>
          api("/api/settings", { method: "POST", body: JSON.stringify(edited) }));
        Object.assign(state.settingValues, edited);
        for (const k of Object.keys(edited)) delete edited[k];
        say("settings-note", "ok", publishedMessage(result.site));
      } catch (error) {
        say("settings-note", "bad", error.message);
      }
    });
    body.append(save);

    host.append(el("div", { className: "card" }, [
      el("div", { className: "card-head" }, [icon(group.icon),
        el("span", { className: "grow", textContent: group.name })]),
      body,
    ]));
  }

  // who can sign in
  const rows = el("div", { className: "rows" });
  for (const u of state.users || []) {
    const row = el("div", { className: "srow" });
    row.append(el("span", { className: "ico" }, icon("person", 19)));
    const tags = el("div", { style: "display:flex;gap:.35rem;margin-top:.25rem" }, [
      el("span", { className: "tag", textContent: u.role }),
      el("span", { className: `tag ${u.active ? "live" : ""}`,
        textContent: u.active ? "Can sign in" : "Switched off" }),
    ]);
    if (!u.hasRecoveryCode) {
      tags.append(el("span", { className: "tag draft", textContent: "No recovery code" }));
    }
    row.append(el("div", { className: "text" }, [
      el("b", { textContent: u.name }),
      el("span", { textContent: `${u.email}${u.lastSeenAt ? "  ·  last here " + when(u.lastSeenAt) : ""}` }),
      tags,
    ]));

    const code = el("button", { className: "btn small", type: "button", textContent: "New code" });
    code.addEventListener("click", async () => {
      if (!confirm(`Give ${u.name} a new recovery code? Their old one stops working.`)) return;
      try {
        const result = await api(`/api/users/${encodeURIComponent(u.email)}/recovery`, { method: "POST" });
        showCode("settings-note", result.recoveryCode,
          `New recovery code for ${u.name}. Shown once, so write it down now.`);
        await loadSettings();
        drawSettings();
      } catch (error) { say("settings-note", "bad", error.message); }
    });
    row.append(code);

    if (u.email !== state.user.email) {
      const toggle = el("button", { className: `btn small ${u.active ? "danger" : ""}`, type: "button",
        textContent: u.active ? "Switch off" : "Switch on" });
      toggle.addEventListener("click", async () => {
        try {
          await api(`/api/users/${encodeURIComponent(u.email)}/active`,
            { method: "POST", body: JSON.stringify({ active: !u.active }) });
          await loadSettings();
          drawSettings();
          say("settings-note", "ok", u.active ? "Switched off and signed out." : "Switched back on.");
        } catch (error) { say("settings-note", "bad", error.message); }
      });
      row.append(toggle);
    }
    rows.append(row);
  }

  const addUser = el("button", { className: "btn", type: "button",
    style: "width:100%;margin-top:.7rem" },
    [icon("plus", 15), el("span", { textContent: "Add somebody" })]);
  addUser.addEventListener("click", () => {
    say("add-user-note", "", "");
    $("add-user-sheet").showModal();
  });

  host.append(el("div", { className: "card" }, [
    el("div", { className: "card-head" }, [icon("person"),
      el("span", { className: "grow", textContent: "Who can sign in" })]),
    el("div", { className: "card-body" }, [rows, addUser]),
  ]));
}

$("add-user-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.submitter || event.target.querySelector("button");
  const email = $("u-email").value.trim().toLowerCase();
  const password = $("u-password").value;
  if (password.length < 10) {
    return say("add-user-note", "bad", "The password needs to be at least 10 characters.");
  }
  try {
    const result = await busy(button, "Creating...", async () => {
      const dk = await derivePassword(email, password);
      return api("/api/users", { method: "POST", body: JSON.stringify({
        email, name: $("u-name").value, role: $("u-role").value, dk }) });
    });
    $("add-user-sheet").close();
    await loadSettings();
    drawSettings();
    showCode("settings-note", result.recoveryCode,
      `Account made for ${$("u-name").value}. This is their recovery code, shown once. Give them the password you typed in person.`);
    $("u-name").value = ""; $("u-email").value = ""; $("u-password").value = "";
  } catch (error) {
    say("add-user-note", "bad", error.message);
  }
});
