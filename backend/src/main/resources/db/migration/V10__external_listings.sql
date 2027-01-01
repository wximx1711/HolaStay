CREATE TABLE external_listings (
 source_url text PRIMARY KEY CHECK (source_url ~ '^https://trohoalac[.]com/chi-tiet-phong/[a-zA-Z0-9_-]+$'),
 name varchar(180),
 latitude double precision CHECK (latitude BETWEEN -90 AND 90),
 longitude double precision CHECK (longitude BETWEEN -180 AND 180),
 min_price bigint CHECK (min_price >= 0),
 max_price bigint CHECK (max_price >= 0),
 imported_at timestamptz NOT NULL DEFAULT now()
);