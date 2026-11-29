ALTER TABLE room_media ADD COLUMN byte_size BIGINT NOT NULL DEFAULT 0 CHECK (byte_size >= 0);
CREATE INDEX idx_room_media_public ON room_media(room_id, access_level, position);
