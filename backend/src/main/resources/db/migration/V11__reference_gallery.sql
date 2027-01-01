ALTER TABLE external_listings DROP CONSTRAINT external_listings_pkey;
ALTER TABLE external_listings ALTER COLUMN source_url DROP NOT NULL,
 ADD UNIQUE(source_url), ADD COLUMN id bigserial PRIMARY KEY,
 ADD COLUMN category varchar(100), ADD COLUMN amenities text,
 ADD COLUMN capacity integer, ADD COLUMN bedrooms integer, ADD COLUMN bathrooms integer,
 ADD COLUMN listed_available boolean, ADD COLUMN edited boolean NOT NULL DEFAULT false;
CREATE TABLE external_photos (
 id bigserial PRIMARY KEY,
 listing_id bigint NOT NULL REFERENCES external_listings ON DELETE CASCADE,
 original_url text NOT NULL, position integer NOT NULL CHECK(position>=0),
 mime text NOT NULL CHECK(mime IN ('image/webp','image/jpeg','image/png')),
 content bytea NOT NULL CHECK(octet_length(content) BETWEEN 1 AND 10000000),
 UNIQUE(listing_id,original_url)
);