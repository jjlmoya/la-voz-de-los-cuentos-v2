CREATE TABLE families (
  id TEXT PRIMARY KEY,
  access_hash TEXT NOT NULL UNIQUE,
  recovery_hash TEXT NOT NULL UNIQUE,
  generation INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE sessions (
  hash TEXT PRIMARY KEY,
  family TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  generation INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE TABLE adventures (
  family TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  reader TEXT NOT NULL,
  revision INTEGER NOT NULL,
  snapshot TEXT NOT NULL,
  PRIMARY KEY (family, reader)
);
