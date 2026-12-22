-- One row per device that reached the top. level only grows; at moves with it; first_at never changes.
CREATE TABLE climbers (
  device TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  level INTEGER NOT NULL,
  first_at TEXT NOT NULL,
  at TEXT NOT NULL
);
CREATE INDEX climbers_order ON climbers (level DESC, at ASC);
