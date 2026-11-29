ALTER TABLE viewing_requests DROP CONSTRAINT viewing_requests_status_check;
ALTER TABLE viewing_requests ADD CONSTRAINT viewing_requests_status_check
  CHECK (status IN ('PENDING', 'CONFIRMED', 'DECLINED', 'VISITED'));
ALTER TABLE viewing_requests ADD COLUMN visit_reported_at TIMESTAMPTZ;
ALTER TABLE viewing_requests ADD CONSTRAINT viewing_visit_consistency
  CHECK ((status = 'VISITED' AND visit_reported_at IS NOT NULL)
      OR (status <> 'VISITED' AND visit_reported_at IS NULL));
