ALTER TABLE external_listings ADD COLUMN data_verified boolean NOT NULL DEFAULT false;

-- Preserve the first photo in gallery order for each byte-identical copy.
WITH ranked AS (
  SELECT id, first_value(id) OVER (
    PARTITION BY listing_id, sha256(content) ORDER BY position, id
  ) AS keep_id FROM external_photos
)
DELETE FROM external_photos p USING ranked r, external_photos k
WHERE p.id = r.id AND k.id = r.keep_id AND p.id <> k.id AND p.content = k.content;

CREATE UNIQUE INDEX gallery_unique_content ON external_photos(listing_id, sha256(content));
CREATE INDEX gallery_order ON external_photos(listing_id, position, id);
