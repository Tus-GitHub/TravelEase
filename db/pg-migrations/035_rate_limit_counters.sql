-- Approved 17 December 2026: shared, cross-instance counters for request throttling
-- (login, signup, forgot-password, route enquiries). Keys are SHA-256 hashes, so no email/IP is stored.
CREATE TABLE rate_limit_counters (
  bucket_key CHAR(64) NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  hit_count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (bucket_key, window_start),
  CHECK (hit_count > 0)
);
CREATE INDEX idx_rate_limit_counters_window ON rate_limit_counters(window_start);
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='travel_app_dev') THEN
    GRANT SELECT,INSERT,UPDATE,DELETE ON rate_limit_counters TO travel_app_dev;
  END IF;
END $$;
