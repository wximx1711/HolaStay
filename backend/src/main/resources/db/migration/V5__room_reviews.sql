CREATE TABLE room_reviews (
    id UUID PRIMARY KEY,
    room_id UUID NOT NULL REFERENCES rooms(id),
    viewing_request_id UUID NOT NULL UNIQUE REFERENCES viewing_requests(id),
    author_name VARCHAR(120) NOT NULL,
    author_email VARCHAR(320) NOT NULL,
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    body VARCHAR(2000) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    moderation_reason VARCHAR(500),
    moderated_by UUID REFERENCES users(id),
    moderated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT review_moderation_consistency CHECK (
        (status = 'PENDING' AND moderated_by IS NULL AND moderated_at IS NULL)
        OR (status <> 'PENDING' AND moderated_by IS NOT NULL AND moderated_at IS NOT NULL)
    )
);
CREATE INDEX idx_room_reviews_public ON room_reviews(room_id, status, created_at DESC);
CREATE INDEX idx_room_reviews_pending ON room_reviews(status, created_at);
