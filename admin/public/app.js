/*
  The farm's editor.

  Plain modules, no framework and no build step, so this file is the whole
  thing and anybody can read it. It is written for a phone on a slow
  connection: one request on load, small payloads, and every slow action
  says what it is doing.
*/

const $ = (id) => document.getElementById(id);

const state = {
  user: null,
  kdf: { iterations: 310000, version: 1 },
  listings: [],
  categories: [],
  statuses: [],
  media: [],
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
      ...(options.body instanceof FormData
        ? {}
        : { "content-type": "application/json" }),
      ...(options.headers || {}),
    },
  });
  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }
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
 * The stretching happens here rather than on the server, which has only
 * ten milliseconds of processor time per request on the free plan. The
 * salt is the email address, so it is different for every user without
 * needing a round trip that would reveal who has an account.
 * ------------------------------------------------------------------ */

async function derivePassword(email, password) {
  const encoder = new TextEncoder();
  const saltSource = `akunnama-farms:v${state.kdf.version}:${email.trim().toLowerCase()}`;
  const salt = await crypto.subtle.digest("SHA-256", encoder.encode(saltSource));
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: state.kdf.iterations,
      hash: "SHA-256",
    },
    key,
    256,
  );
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
  const p = document.createElement("p");
  p.className = `note ${kind}`;
  p.textContent = message;
  box.append(p);
  if (kind === "ok") {
    setTimeout(() => {
      if (box.contains(p)) p.remove();
    }, 6000);
  }
}

function naira(value) {
  if (value === null || value === undefined || value === "") return "On enquiry";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function statusClass(status) {
  if (status === "Available") return "available";
  if (status === "Available on Preorder") return "preorder";
  if (status === "Reserved") return "reserved";
  return "sold";
}

function imageUrl(image) {
  if (!image) return "";
  if (image.kind === "upload") return image.url;
  const found = state.library.find((entry) => entry.id === image.id);
  return found ? found.thumb || found.src : "";
}

async function busy(button, label, work) {
  const original = button.textContent;
  button.disabled = true;
  button.textContent = label;
  try {
    return await work();
  } finally {
    button.disabled = false;
    button.textContent = original;
  }
}

/* ------------------------------------------------------------------ *
 * signing in
 * ------------------------------------------------------------------ */

$("signin-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.submitter || event.target.querySelector("button");
  const email = $("email").value.trim().toLowerCase();
  const password = $("password").value;
  if (!email || !password) {
    say("signin-note", "bad", "Enter your email and password.");
    return;
  }
  say("signin-note", "info", "Checking...");
  try {
    await busy(button, "Checking...", async () => {
      const dk = await derivePassword(email, password);
      const result = await api("/api/login", {
        method: "POST",
        body: JSON.stringify({ email, dk }),
      });
      state.user = result.user;
    });
    $("password").value = "";
    say("signin-note", "", "");
    await openEditor();
  } catch (error) {
    say("signin-note", "bad", error.message);
  }
});

$("sign-out").addEventListener("click", async () => {
  await api("/api/logout", { method: "POST" }).catch(() => {});
  location.reload();
});

/* ------------------------------------------------------------------ *
 * the shell
 * ------------------------------------------------------------------ */

function showTab(which) {
  const animals = which === "animals";
  $("tab-animals").setAttribute("aria-selected", String(animals));
  $("tab-pictures").setAttribute("aria-selected", String(!animals));
  $("panel-animals").hidden = !animals;
  $("panel-pictures").hidden = animals;
}

$("tab-animals").addEventListener("click", () => showTab("animals"));
$("tab-pictures").addEventListener("click", () => showTab("pictures"));
$("menu-button").addEventListener("click", () => {
  $("account-who").textContent = `${state.user.name || "Signed in"} (${state.user.email})`;
  say("account-note", "", "");
  $("account-sheet").showModal();
});

async function openEditor() {
  $("signin").hidden = true;
  $("app").hidden = false;
  await Promise.all([loadListings(), loadMedia(), loadLibrary()]);
  renderListings();
  renderMedia();
}

/* ------------------------------------------------------------------ *
 * animals
 * ------------------------------------------------------------------ */

async function loadListings() {
  const data = await api("/api/listings");
  state.listings = data.listings;
  state.categories = data.categories;
  state.statuses = data.statuses;
}

function renderListings() {
  const host = $("listing-list");
  host.innerHTML = "";
  if (!state.listings.length) {
    host.innerHTML =
      '<p class="empty">Nothing on the marketplace yet. Add your first animal above.</p>';
    return;
  }
  for (const listing of state.listings) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `card${listing.hidden ? " dim" : ""}`;
    card.addEventListener("click", () => editListing(listing));

    const img = document.createElement("img");
    img.className = "thumb";
    img.loading = "lazy";
    img.alt = "";
    img.src = imageUrl(listing.image);

    const body = document.createElement("div");
    body.className = "body";

    const title = document.createElement("p");
    title.className = "title";
    title.textContent = listing.title;

    const meta = document.createElement("p");
    meta.className = "meta";
    const pill = document.createElement("span");
    pill.className = `pill ${statusClass(listing.status)}`;
    pill.textContent = listing.status;
    meta.append(pill, ` ${listing.category}`);
    if (listing.hidden) {
      const hidden = document.createElement("span");
      hidden.className = "pill hidden";
      hidden.textContent = "Hidden";
      meta.append(" ", hidden);
    }

    const price = document.createElement("p");
    price.className = "price";
    price.textContent =
      naira(listing.price) + (listing.priceNote ? ` ${listing.priceNote}` : "");

    body.append(title, meta, price);
    card.append(img, body);
    host.append(card);
  }
}

function fillSelect(select, values, chosen) {
  select.innerHTML = "";
  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    if (value === chosen) option.selected = true;
    select.append(option);
  }
}

function setPicked(image) {
  state.pickedImage = image;
  const preview = $("l-image-preview");
  const label = $("l-image-label");
  if (!image) {
    preview.removeAttribute("src");
    label.textContent = "No picture chosen yet.";
    return;
  }
  preview.src = imageUrl(image);
  label.textContent =
    image.kind === "library"
      ? `From the website's photos (${image.id}).`
      : "One of your uploads.";
}

$("add-listing").addEventListener("click", () => editListing(null));

function editListing(listing) {
  state.editing = listing;
  say("listing-note", "", "");
  $("listing-sheet-title").textContent = listing
    ? "Change this animal"
    : "Add an animal";
  fillSelect($("l-category"), state.categories, listing?.category);
  fillSelect($("l-status"), state.statuses, listing?.status || "Available");
  $("l-title").value = listing?.title || "";
  $("l-price").value = listing?.price ?? "";
  $("l-price-note").value = listing?.priceNote || "";
  $("l-breed").value = listing?.breed || "";
  $("l-size").value = listing?.size || "";
  $("l-note").value = listing?.note || "";
  $("l-hidden").checked = !!listing?.hidden;
  $("l-delete").hidden = !listing;
  setPicked(listing?.image || null);
  $("listing-sheet").showModal();
}

$("listing-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("l-save");
  const priceRaw = $("l-price").value.replace(/[^\d]/g, "");
  const payload = {
    title: $("l-title").value,
    category: $("l-category").value,
    status: $("l-status").value,
    price: priceRaw === "" ? null : Number(priceRaw),
    priceNote: $("l-price-note").value,
    breed: $("l-breed").value,
    size: $("l-size").value,
    note: $("l-note").value,
    hidden: $("l-hidden").checked,
    image: state.pickedImage,
  };
  if (!payload.image) {
    say("listing-note", "bad", "Pick a picture for this animal.");
    return;
  }
  try {
    const result = await busy(button, "Saving...", () =>
      state.editing
        ? api(`/api/listings/${state.editing.id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
          })
        : api("/api/listings", {
            method: "POST",
            body: JSON.stringify(payload),
          }),
    );
    await loadListings();
    renderListings();
    $("listing-sheet").close();
    say("banner", "ok", savedMessage(result.published));
  } catch (error) {
    say("listing-note", "bad", error.message);
  }
});

$("l-delete").addEventListener("click", async () => {
  if (!state.editing) return;
  const sure = confirm(
    `Remove "${state.editing.title}" from the website? This cannot be undone.`,
  );
  if (!sure) return;
  try {
    const result = await busy($("l-delete"), "Removing...", () =>
      api(`/api/listings/${state.editing.id}`, { method: "DELETE" }),
    );
    await loadListings();
    renderListings();
    $("listing-sheet").close();
    say("banner", "ok", savedMessage(result.published));
  } catch (error) {
    say("listing-note", "bad", error.message);
  }
});

function savedMessage(published) {
  if (!published) return "Saved.";
  if (published.rebuild === "queued") {
    return "Saved. The website shows it now, and the pages finish updating in about two minutes.";
  }
  if (published.rebuild === "cooling-down") {
    return "Saved. The website shows it now. The pages update with your other recent changes shortly.";
  }
  return "Saved. The website shows it now.";
}

/* ------------------------------------------------------------------ *
 * choosing a picture
 * ------------------------------------------------------------------ */

async function loadLibrary() {
  const data = await api("/api/library");
  state.library = data.library;
  state.libraryCategories = data.categories;
}

let pickerChoice = null;

$("choose-image").addEventListener("click", () => {
  pickerChoice = state.pickedImage;
  fillSelect($("picker-category"), ["All", ...state.libraryCategories], "All");
  renderPicker();
  $("picker-sheet").showModal();
});

$("picker-source").addEventListener("change", renderPicker);
$("picker-category").addEventListener("change", renderPicker);

function renderPicker() {
  const source = $("picker-source").value;
  const category = $("picker-category").value;
  $("picker-category-field").hidden = source !== "library";
  const grid = $("picker-grid");
  grid.innerHTML = "";

  const items =
    source === "library"
      ? state.library
          .filter((e) => category === "All" || e.category === category)
          .map((e) => ({
            key: e.id,
            src: e.thumb || e.src,
            image: { kind: "library", id: e.id },
          }))
      : state.media
          .filter((m) => m.kind === "image" && m.status === "ready")
          .map((m) => ({
            key: m.id,
            src: (m.srcset[0] || { file: m.src }).file,
            image: {
              kind: "upload",
              url: m.src,
              w: m.w,
              h: m.h,
              alt: m.alt,
            },
          }));

  if (!items.length) {
    grid.innerHTML =
      '<p class="empty">Nothing here yet. Add a photo on the Pictures tab.</p>';
    return;
  }

  for (const item of items) {
    const button = document.createElement("button");
    button.type = "button";
    const chosen =
      pickerChoice &&
      ((pickerChoice.kind === "library" && pickerChoice.id === item.key) ||
        (pickerChoice.kind === "upload" && pickerChoice.url === item.image.url));
    button.setAttribute("aria-pressed", String(!!chosen));
    const img = document.createElement("img");
    img.loading = "lazy";
    img.alt = "";
    img.src = item.src;
    button.append(img);
    button.addEventListener("click", () => {
      pickerChoice = item.image;
      renderPicker();
    });
    grid.append(button);
  }
}

$("picker-use").addEventListener("click", () => {
  if (pickerChoice) setPicked(pickerChoice);
  $("picker-sheet").close();
});

/* ------------------------------------------------------------------ *
 * pictures and video
 * ------------------------------------------------------------------ */

async function loadMedia() {
  const data = await api("/api/media");
  state.media = data.media;
}

function renderMedia() {
  const host = $("media-list");
  host.innerHTML = "";
  if (!state.media.length) {
    host.innerHTML =
      '<p class="empty">No uploads yet. Everything on the website so far came from the folder you sent.</p>';
    return;
  }
  for (const item of state.media) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "card";
    card.addEventListener("click", () => openMedia(item));

    const img = document.createElement("img");
    img.className = "thumb";
    img.loading = "lazy";
    img.alt = "";
    if (item.kind === "image") img.src = (item.srcset[0] || { file: item.src }).file;
    else if (item.poster) img.src = item.poster;

    const body = document.createElement("div");
    body.className = "body";
    const title = document.createElement("p");
    title.className = "title";
    title.textContent = item.title;
    const meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = item.kind === "video" ? "Video" : "Photo";
    if (item.status === "processing") {
      meta.textContent += " - being prepared, check back in a few minutes";
    } else if (item.status === "failed") {
      meta.textContent += ` - could not be prepared. ${item.note}`;
    }
    body.append(title, meta);
    card.append(img, body);
    host.append(card);
  }
}

$("add-photo").addEventListener("click", () => $("photo-input").click());
$("add-video").addEventListener("click", () => $("video-input").click());

/**
 * Shrinks a photograph in the browser before it is sent.
 *
 * A phone camera file is several megabytes; what the website needs is three
 * WebP files of at most 1600 pixels. Doing it here means an upload over a
 * mobile connection is a few hundred kilobytes instead of several megabytes,
 * and nothing has to resize images on the server.
 *
 * The whole picture is always kept. Nothing is cropped, which is the rule
 * the rest of the site follows too.
 */
async function shrink(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const full = { w: bitmap.width, h: bitmap.height };
  const widths = [480, 960, 1600].filter((w) => w <= full.w);
  if (!widths.length) widths.push(full.w);

  const parts = [];
  for (const width of widths) {
    const height = Math.round((full.h / full.w) * width);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, width, height);
    // Quality 72, the same as every other photograph on the site.
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.72),
    );
    if (blob) parts.push({ width, blob });
  }
  bitmap.close();
  return { full, parts };
}

function showProgress(text, fraction) {
  $("upload-progress").hidden = false;
  $("upload-text").textContent = text;
  $("upload-bar").style.width = `${Math.round(fraction * 100)}%`;
}

function hideProgress() {
  $("upload-progress").hidden = true;
  $("upload-bar").style.width = "0";
}

$("photo-input").addEventListener("change", async (event) => {
  const files = [...event.target.files];
  event.target.value = "";
  if (!files.length) return;

  let done = 0;
  for (const file of files) {
    const alt = prompt(
      `Describe this photo in a few words, for someone who cannot see it.\n\n(${file.name})`,
      "",
    );
    if (alt === null) continue;
    if (!alt.trim()) {
      say("banner", "bad", "A photo needs a description. That one was skipped.");
      continue;
    }
    try {
      showProgress(`Preparing ${file.name}...`, done / files.length);
      const { full, parts } = await shrink(file);
      const form = new FormData();
      form.set("alt", alt.trim());
      form.set("title", alt.trim().slice(0, 60));
      form.set("w", String(full.w));
      form.set("h", String(full.h));
      form.set("widths", parts.map((p) => p.width).join(","));
      for (const part of parts) {
        form.set(`w${part.width}`, part.blob, `w${part.width}.webp`);
      }
      showProgress(`Sending ${file.name}...`, (done + 0.5) / files.length);
      await api("/api/media/image", { method: "POST", body: form });
      done += 1;
    } catch (error) {
      say("banner", "bad", `${file.name}: ${error.message}`);
    }
  }
  hideProgress();
  await loadMedia();
  renderMedia();
  if (done) {
    say("banner", "ok", `${done} photo${done === 1 ? "" : "s"} added.`);
  }
});

$("video-input").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;

  const alt = prompt("Describe what this video shows, in a few words.", "");
  if (alt === null) return;
  if (!alt.trim()) {
    say("banner", "bad", "A video needs a description.");
    return;
  }
  if (file.size > 95 * 1024 * 1024) {
    say(
      "banner",
      "bad",
      "That video is too big. Trim it to about a minute and a half and try again.",
    );
    return;
  }

  try {
    showProgress(`Sending ${file.name}. This can take a while on mobile data.`, 0.3);
    const form = new FormData();
    form.set("alt", alt.trim());
    form.set("title", alt.trim().slice(0, 60));
    form.set("file", file, file.name);
    await api("/api/media/video", { method: "POST", body: form });
    hideProgress();
    await loadMedia();
    renderMedia();
    say(
      "banner",
      "ok",
      "Video received. It is being prepared for the website, which takes a few minutes.",
    );
  } catch (error) {
    hideProgress();
    say("banner", "bad", error.message);
  }
});

let openMediaItem = null;

function openMedia(item) {
  openMediaItem = item;
  say("media-note", "", "");
  $("media-sheet-title").textContent = item.kind === "video" ? "Video" : "Photo";
  const preview = $("media-preview");
  preview.innerHTML = "";
  if (item.kind === "image") {
    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.alt;
    img.style.maxWidth = "100%";
    img.style.borderRadius = "10px";
    preview.append(img);
  } else if (item.status === "ready") {
    const video = document.createElement("video");
    video.src = item.src;
    video.poster = item.poster;
    video.controls = true;
    video.playsInline = true;
    video.style.maxWidth = "100%";
    video.style.borderRadius = "10px";
    preview.append(video);
  } else {
    say(
      "media-note",
      item.status === "failed" ? "bad" : "info",
      item.status === "failed"
        ? `This video could not be prepared. ${item.note}`
        : "This video is still being prepared. Check back in a few minutes.",
    );
  }

  const facts = $("media-facts");
  facts.innerHTML = "";
  const rows = [
    ["Description", item.alt],
    ["Added", new Date(item.createdAt).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })],
    ["Size", `${Math.max(1, Math.round(item.bytes / 1024))} KB`],
  ];
  if (item.w) rows.push(["Dimensions", `${item.w} by ${item.h}`]);
  for (const [name, value] of rows) {
    const dt = document.createElement("dt");
    dt.textContent = name;
    dt.style.fontWeight = "700";
    const dd = document.createElement("dd");
    dd.textContent = value;
    dd.style.margin = "0 0 .5rem";
    facts.append(dt, dd);
  }
  $("media-sheet").showModal();
}

$("media-delete").addEventListener("click", async () => {
  if (!openMediaItem) return;
  if (!confirm("Delete this file? This cannot be undone.")) return;
  try {
    await busy($("media-delete"), "Deleting...", () =>
      api(`/api/media/${openMediaItem.id}`, { method: "DELETE" }),
    );
    await loadMedia();
    renderMedia();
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
    say("account-note", "bad", "The new password needs to be at least 10 characters.");
    return;
  }
  try {
    await busy(button, "Changing...", async () => {
      const current = await derivePassword(state.user.email, currentPassword);
      const next = await derivePassword(state.user.email, nextPassword);
      await api("/api/password", {
        method: "POST",
        body: JSON.stringify({ current, next }),
      });
    });
    $("p-current").value = "";
    $("p-next").value = "";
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
  } catch {
    /* the defaults will do */
  }
  try {
    const me = await api("/api/me");
    if (me.user) {
      state.user = me.user;
      await openEditor();
      return;
    }
  } catch {
    /* not signed in */
  }
  $("signin").hidden = false;
})();
