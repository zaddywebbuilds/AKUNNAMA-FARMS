-- Getting back in without an email.
--
-- The usual "we have sent you a link" needs something that can send mail.
-- Cloudflare cannot, and a provider's free tier wants a verified domain
-- and an account of its own. A reset link that silently never arrives is
-- worse than no reset at all.
--
-- So each person gets a recovery code: twenty characters of randomness,
-- shown once, written down and kept somewhere safe. It sets a new
-- password on its own, and using it immediately issues a fresh one, so a
-- code that has been used is dead.
--
-- Only a hash of it is kept, salted, so a copy of this table does not let
-- anybody in. A plain SHA-256 is enough here where it would not be for a
-- password, because nobody is going to guess ninety-odd bits.

ALTER TABLE users ADD COLUMN recovery_salt TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN recovery_hash TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN recovery_set_at TEXT NOT NULL DEFAULT '';
