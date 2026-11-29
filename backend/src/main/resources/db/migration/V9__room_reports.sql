CREATE TABLE room_reports (
  id UUID PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES rooms(id),
  reporter_email VARCHAR(320) NOT NULL,
  reason VARCHAR(40) NOT NULL CHECK (reason IN ('FALSE_INFORMATION', 'UNAVAILABLE', 'FRAUD', 'OTHER')),
  details VARCHAR(1000) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'DISMISSED', 'HIDDEN')),
  admin_notes VARCHAR(1000),
  handled_by UUID REFERENCES users(id),
  handled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT report_handling_consistency CHECK (
    (status = 'PENDING' AND handled_by IS NULL AND handled_at IS NULL) OR
    (status <> 'PENDING' AND handled_by IS NOT NULL AND handled_at IS NOT NULL)
  )
);
CREATE INDEX room_reports_pending_idx ON room_reports (created_at) WHERE status = 'PENDING';
CREATE INDEX room_reports_room_idx ON room_reports (room_id);
