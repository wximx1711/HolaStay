CREATE TABLE viewing_requests (
    id UUID PRIMARY KEY,
    room_id UUID NOT NULL REFERENCES rooms(id),
    guest_name VARCHAR(120) NOT NULL,
    guest_email VARCHAR(320) NOT NULL,
    desired_at TIMESTAMPTZ NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'DECLINED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    handled_at TIMESTAMPTZ,
    CONSTRAINT viewing_handled_consistency CHECK (
        (status = 'PENDING' AND handled_at IS NULL)
        OR (status <> 'PENDING' AND handled_at IS NOT NULL)
    )
);
CREATE INDEX idx_viewing_room_status ON viewing_requests(room_id, status, desired_at);
CREATE INDEX idx_viewing_guest_email ON viewing_requests(guest_email, created_at DESC);
CREATE UNIQUE INDEX uq_viewing_pending_slot ON viewing_requests(room_id, guest_email, desired_at) WHERE status = 'PENDING';
