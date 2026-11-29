ALTER TABLE verification_records
    ADD COLUMN inspection_at TIMESTAMPTZ;

ALTER TABLE verification_records
    ADD CONSTRAINT verification_review_consistency CHECK (
        (status = 'PENDING' AND reviewed_by IS NULL AND reviewed_at IS NULL)
        OR (status <> 'PENDING' AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)
    );

CREATE INDEX idx_verification_pending ON verification_records(status, requested_at DESC);
CREATE UNIQUE INDEX uq_verification_one_pending_per_room ON verification_records(room_id) WHERE status = 'PENDING';
