-- Akunnama Farms editor.
--
-- Safe to run more than once: every statement is IF NOT EXISTS, so applying
-- the schema to a database that already holds listings changes nothing.

CREATE TABLE IF NOT EXISTS users (
  email       TEXT PRIMARY KEY,
  name        TEXT NOT NULL DEFAULT '',
  salt        TEXT NOT NULL,
  hash        TEXT NOT NULL,
  iterations  INTEGER NOT NULL,
  created_at  TEXT NOT NULL
);

-- Only the SHA-256 of a session token is kept, so a copy of this table does
-- not let anybody sign in.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash  TEXT PRIMARY KEY,
  email       TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  expires_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_expires ON sessions (expires_at);

-- Failed sign-in attempts, so a guessed password can be slowed down.
CREATE TABLE IF NOT EXISTS login_attempts (
  email  TEXT NOT NULL,
  at     TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS login_attempts_email ON login_attempts (email, at);

CREATE TABLE IF NOT EXISTS listings (
  id          TEXT PRIMARY KEY,
  category    TEXT NOT NULL,
  slug        TEXT NOT NULL,
  title       TEXT NOT NULL,
  note        TEXT NOT NULL DEFAULT '',
  breed       TEXT NOT NULL DEFAULT '',
  size        TEXT NOT NULL DEFAULT '',
  status      TEXT NOT NULL DEFAULT 'Available',
  -- Naira. NULL means "On enquiry": a price only ever shows because
  -- somebody typed one in.
  price       INTEGER,
  price_note  TEXT NOT NULL DEFAULT '',
  -- JSON: {"kind":"library","id":"cattle-11"} or
  --       {"kind":"upload","url":"...","w":0,"h":0,"alt":"..."}
  image       TEXT NOT NULL,
  position    INTEGER NOT NULL DEFAULT 0,
  hidden      INTEGER NOT NULL DEFAULT 0,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS listings_order ON listings (hidden, position);

-- The bytes of every uploaded picture.
--
-- A database is an odd place to keep images, and with a bucket available
-- this would be a bucket. R2 needs a card on the account, this does not,
-- and the whole of the farm's existing media library is about 157 MB
-- against a 500 MB database, so there is room for roughly two thousand
-- uploads. The build pulls them into the static site, so visitors are
-- served from GitHub's network and almost never touch this table.
CREATE TABLE IF NOT EXISTS files (
  key           TEXT PRIMARY KEY,   -- e.g. up-k7p2m9qx-960.webp
  media_id      TEXT NOT NULL,
  content_type  TEXT NOT NULL,
  bytes         INTEGER NOT NULL,
  content       BLOB NOT NULL,
  created_at    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS files_media ON files (media_id);

CREATE TABLE IF NOT EXISTS media (
  id          TEXT PRIMARY KEY,
  kind        TEXT NOT NULL,                    -- image
  title       TEXT NOT NULL DEFAULT '',
  alt         TEXT NOT NULL DEFAULT '',
  category    TEXT NOT NULL DEFAULT '',
  w           INTEGER NOT NULL DEFAULT 0,
  h           INTEGER NOT NULL DEFAULT 0,
  src         TEXT NOT NULL,                    -- the path it is served at
  srcset      TEXT NOT NULL DEFAULT '[]',       -- JSON [{w,h,file}]
  status      TEXT NOT NULL DEFAULT 'ready',
  note        TEXT NOT NULL DEFAULT '',
  bytes       INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS media_kind ON media (kind, created_at);

-- Who changed what. Worth having the first time two people disagree about
-- whether a price was already put up.
CREATE TABLE IF NOT EXISTS audit (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  at      TEXT NOT NULL,
  email   TEXT NOT NULL,
  action  TEXT NOT NULL,
  detail  TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS audit_at ON audit (at);

-- Odds and ends the Worker needs to remember between requests, such as when
-- the site was last asked to rebuild.
CREATE TABLE IF NOT EXISTS meta (
  key    TEXT PRIMARY KEY,
  value  TEXT NOT NULL
);
