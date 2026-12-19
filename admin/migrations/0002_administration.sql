-- The full administration system.
--
-- Built on top of 0001, which already holds users, sessions, listings,
-- media and the uploaded picture bytes. Nothing here drops or rewrites an
-- existing table, because by the time this runs there is live data in them.

-- ---------------------------------------------------------------- people

-- owner: everything. staff: everything except accounts, settings and
-- deleting things outright.
ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'owner';
ALTER TABLE users ADD COLUMN active INTEGER NOT NULL DEFAULT 1;
ALTER TABLE users ADD COLUMN last_seen_at TEXT NOT NULL DEFAULT '';

-- What was changed, by whom. The first time two people disagree about
-- whether a price was already put up, this settles it.
ALTER TABLE audit ADD COLUMN target TEXT NOT NULL DEFAULT '';

-- ------------------------------------------------------------ livestock

CREATE TABLE IF NOT EXISTS categories (
  slug        TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  singular    TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  position    INTEGER NOT NULL DEFAULT 0,
  active      INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS breeds (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  category_slug  TEXT NOT NULL,
  name           TEXT NOT NULL,
  active         INTEGER NOT NULL DEFAULT 1,
  UNIQUE (category_slug, name)
);

-- Facts about an animal. Every one of these is optional and empty by
-- default: the site has always refused to state a weight or an age that
-- nobody measured, and an empty field simply does not appear.
ALTER TABLE listings ADD COLUMN sex TEXT NOT NULL DEFAULT '';
ALTER TABLE listings ADD COLUMN age TEXT NOT NULL DEFAULT '';
ALTER TABLE listings ADD COLUMN weight TEXT NOT NULL DEFAULT '';
-- 0 means "not counted", which is different from none left.
ALTER TABLE listings ADD COLUMN quantity INTEGER NOT NULL DEFAULT 0;
ALTER TABLE listings ADD COLUMN reserved_count INTEGER NOT NULL DEFAULT 0;

-- fixed: one price. from: a starting price. range: price to price_max.
-- quote: priced on enquiry, which stays the default.
ALTER TABLE listings ADD COLUMN price_mode TEXT NOT NULL DEFAULT 'quote';
ALTER TABLE listings ADD COLUMN price_max INTEGER;

ALTER TABLE listings ADD COLUMN featured INTEGER NOT NULL DEFAULT 0;
-- draft: only visible here. published: on the website. archived: kept for
-- the record, off the website, and out of the way.
ALTER TABLE listings ADD COLUMN state TEXT NOT NULL DEFAULT 'published';
-- More photographs of the same animal, as a JSON array of media ids.
ALTER TABLE listings ADD COLUMN gallery TEXT NOT NULL DEFAULT '[]';
ALTER TABLE listings ADD COLUMN created_at TEXT NOT NULL DEFAULT '';

-- Anything hidden before this ran is a draft now, which is the same thing
-- said more clearly.
UPDATE listings SET state = 'draft' WHERE hidden = 1;
UPDATE listings SET price_mode = 'fixed' WHERE price IS NOT NULL;
UPDATE listings SET created_at = COALESCE(NULLIF(updated_at, ''), date('now'))
  WHERE created_at = '';

CREATE INDEX IF NOT EXISTS listings_state ON listings (state, position);

-- Every price change, so a figure can always be traced to a day and a person.
CREATE TABLE IF NOT EXISTS price_history (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  listing_id    TEXT NOT NULL,
  at            TEXT NOT NULL,
  email         TEXT NOT NULL,
  old_mode      TEXT NOT NULL DEFAULT '',
  old_price     INTEGER,
  old_price_max INTEGER,
  new_mode      TEXT NOT NULL DEFAULT '',
  new_price     INTEGER,
  new_price_max INTEGER,
  note          TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS price_history_listing
  ON price_history (listing_id, at);

-- ---------------------------------------------------------------- media

-- The hash of the original, so the same photograph uploaded twice is
-- spotted rather than quietly stored again.
ALTER TABLE media ADD COLUMN sha256 TEXT NOT NULL DEFAULT '';
ALTER TABLE media ADD COLUMN caption TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS media_sha ON media (sha256);

-- ------------------------------------------------- the website's content

CREATE TABLE IF NOT EXISTS pages (
  slug            TEXT PRIMARY KEY,
  name            TEXT NOT NULL,
  path            TEXT NOT NULL,
  seo_title       TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  social_image    TEXT NOT NULL DEFAULT '',
  noindex         INTEGER NOT NULL DEFAULT 0,
  position        INTEGER NOT NULL DEFAULT 0
);

-- A section is one editable block of a page. "fields" describes what can
-- be edited and how it is shown, so the editor builds its own forms and
-- nobody has to write HTML to change a headline.
CREATE TABLE IF NOT EXISTS sections (
  id          TEXT PRIMARY KEY,
  page_slug   TEXT NOT NULL,
  key         TEXT NOT NULL,
  name        TEXT NOT NULL,
  hint        TEXT NOT NULL DEFAULT '',
  position    INTEGER NOT NULL DEFAULT 0,
  visible     INTEGER NOT NULL DEFAULT 1,
  -- 0 for a section the site cannot sensibly be published without.
  optional    INTEGER NOT NULL DEFAULT 1,
  fields      TEXT NOT NULL DEFAULT '[]',
  published   TEXT NOT NULL DEFAULT '{}',
  -- Empty when there is nothing unpublished. Anything else is a draft
  -- waiting to be looked at.
  draft       TEXT NOT NULL DEFAULT '',
  updated_at  TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS sections_page ON sections (page_slug, position);

-- Every published version, so a change can be put back.
CREATE TABLE IF NOT EXISTS content_versions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  section_id  TEXT NOT NULL,
  at          TEXT NOT NULL,
  email       TEXT NOT NULL,
  payload     TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS content_versions_section
  ON content_versions (section_id, at);

-- ------------------------------------------------------------ customers

CREATE TABLE IF NOT EXISTS customers (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  phone      TEXT NOT NULL DEFAULT '',
  email      TEXT NOT NULL DEFAULT '',
  location   TEXT NOT NULL DEFAULT '',
  notes      TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS customers_phone ON customers (phone);

CREATE TABLE IF NOT EXISTS enquiries (
  id          TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL DEFAULT '',
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL DEFAULT '',
  email       TEXT NOT NULL DEFAULT '',
  interest    TEXT NOT NULL DEFAULT '',
  quantity    TEXT NOT NULL DEFAULT '',
  budget      TEXT NOT NULL DEFAULT '',
  wanted_for  TEXT NOT NULL DEFAULT '',
  destination TEXT NOT NULL DEFAULT '',
  message     TEXT NOT NULL DEFAULT '',
  -- website: the form. whatsapp / phone / in person: typed in by hand.
  -- Nothing here pretends to read WhatsApp on its own.
  source      TEXT NOT NULL DEFAULT 'website',
  status      TEXT NOT NULL DEFAULT 'New',
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS enquiries_status ON enquiries (status, created_at);

CREATE TABLE IF NOT EXISTS enquiry_notes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  enquiry_id  TEXT NOT NULL,
  at          TEXT NOT NULL,
  email       TEXT NOT NULL,
  note        TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS enquiry_notes_enquiry ON enquiry_notes (enquiry_id, at);

-- --------------------------------------------------------- reservations

CREATE TABLE IF NOT EXISTS reservations (
  id             TEXT PRIMARY KEY,
  enquiry_id     TEXT NOT NULL DEFAULT '',
  customer_name  TEXT NOT NULL,
  customer_phone TEXT NOT NULL DEFAULT '',
  listing_id     TEXT NOT NULL DEFAULT '',
  listing_title  TEXT NOT NULL DEFAULT '',
  quantity       INTEGER NOT NULL DEFAULT 1,
  agreed_price   INTEGER,
  reserved_on    TEXT NOT NULL DEFAULT '',
  due_on         TEXT NOT NULL DEFAULT '',
  fulfilment     TEXT NOT NULL DEFAULT '',
  -- Held: agreed, nothing paid. Deposit paid. Paid in full. Completed.
  -- Cancelled.
  status         TEXT NOT NULL DEFAULT 'Held',
  notes          TEXT NOT NULL DEFAULT '',
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS reservations_status ON reservations (status, created_at);

-- Money is only ever recorded by a person who saw it arrive. Nothing here
-- talks to a bank.
CREATE TABLE IF NOT EXISTS payments (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_id TEXT NOT NULL,
  at             TEXT NOT NULL,
  amount         INTEGER NOT NULL,
  method         TEXT NOT NULL DEFAULT '',
  reference      TEXT NOT NULL DEFAULT '',
  recorded_by    TEXT NOT NULL,
  note           TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS payments_reservation ON payments (reservation_id, at);

-- -------------------------------------------------------- testimonials

CREATE TABLE IF NOT EXISTS testimonials (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  place      TEXT NOT NULL DEFAULT '',
  words      TEXT NOT NULL,
  rating     INTEGER,
  media_id   TEXT NOT NULL DEFAULT '',
  published  INTEGER NOT NULL DEFAULT 0,
  position   INTEGER NOT NULL DEFAULT 0,
  -- A real person said this and agreed to it being shown. Nothing can be
  -- published without it.
  consent    INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

-- ------------------------------------------------------------- settings

CREATE TABLE IF NOT EXISTS settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT ''
);
