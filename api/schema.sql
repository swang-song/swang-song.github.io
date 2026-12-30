-- One row for every note sent from the Support page.
CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,              -- milliseconds
  name TEXT,                                -- NULL is anonymous
  cents INTEGER,                            -- only the owner can read it
  currency TEXT NOT NULL CHECK (currency IN ('CNY', 'AUD')),
  status TEXT NOT NULL DEFAULT 'unverified' CHECK (status IN ('unverified', 'verified', 'hidden')),
  visitor TEXT                              -- a scrambled address that limits spam, erased after a day
);
CREATE INDEX IF NOT EXISTS notes_by_time ON notes (created_at);
