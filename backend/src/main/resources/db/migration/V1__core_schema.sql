CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(320) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    display_name VARCHAR(120) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('LANDLORD', 'ADMIN')),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('PENDING', 'ACTIVE', 'SUSPENDED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE properties (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES users(id),
    name VARCHAR(160) NOT NULL,
    address VARCHAR(300) NOT NULL,
    area VARCHAR(100) NOT NULL,
    latitude NUMERIC(10,7),
    longitude NUMERIC(10,7),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_properties_owner ON properties(owner_id);

CREATE TABLE rooms (
    id UUID PRIMARY KEY,
    property_id UUID NOT NULL REFERENCES properties(id),
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    room_type VARCHAR(40) NOT NULL,
    size_m2 NUMERIC(7,2) NOT NULL CHECK (size_m2 > 0),
    max_occupancy SMALLINT NOT NULL CHECK (max_occupancy > 0),
    rent_vnd BIGINT NOT NULL CHECK (rent_vnd >= 0),
    deposit_vnd BIGINT NOT NULL CHECK (deposit_vnd >= 0),
    electricity_vnd BIGINT CHECK (electricity_vnd >= 0),
    water_vnd BIGINT CHECK (water_vnd >= 0),
    internet_vnd BIGINT CHECK (internet_vnd >= 0),
    service_vnd BIGINT CHECK (service_vnd >= 0),
    parking_vnd BIGINT CHECK (parking_vnd >= 0),
    listing_status VARCHAR(24) NOT NULL DEFAULT 'DRAFT' CHECK (listing_status IN ('DRAFT', 'PENDING_REVIEW', 'APPROVED', 'REJECTED', 'SUSPENDED', 'ARCHIVED')),
    occupancy_status VARCHAR(24) NOT NULL DEFAULT 'AVAILABLE' CHECK (occupancy_status IN ('AVAILABLE', 'RESERVED', 'OCCUPIED', 'UNAVAILABLE')),
    verification_status VARCHAR(24) NOT NULL DEFAULT 'UNVERIFIED' CHECK (verification_status IN ('UNVERIFIED', 'PENDING', 'VERIFIED', 'REJECTED', 'EXPIRED')),
    visible BOOLEAN NOT NULL DEFAULT false,
    moderation_reason TEXT,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_rooms_property ON rooms(property_id);
CREATE INDEX idx_rooms_public ON rooms(listing_status, visible, rent_vnd, created_at DESC);

CREATE TABLE room_media (
    id UUID PRIMARY KEY,
    room_id UUID NOT NULL REFERENCES rooms(id),
    storage_key VARCHAR(500) NOT NULL UNIQUE,
    mime_type VARCHAR(100) NOT NULL,
    position SMALLINT NOT NULL CHECK (position >= 0),
    access_level VARCHAR(16) NOT NULL CHECK (access_level IN ('PUBLIC', 'PRIVATE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_room_media_room ON room_media(room_id, position);

CREATE TABLE verification_records (
    id UUID PRIMARY KEY,
    room_id UUID NOT NULL REFERENCES rooms(id),
    requested_by UUID NOT NULL REFERENCES users(id),
    reviewed_by UUID REFERENCES users(id),
    status VARCHAR(24) NOT NULL CHECK (status IN ('PENDING', 'VERIFIED', 'REJECTED', 'EXPIRED')),
    internal_notes TEXT,
    requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    reviewed_at TIMESTAMPTZ
);
CREATE INDEX idx_verification_room ON verification_records(room_id, requested_at DESC);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY,
    actor_id UUID REFERENCES users(id),
    action VARCHAR(80) NOT NULL,
    resource_type VARCHAR(80) NOT NULL,
    resource_id UUID,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_time ON audit_logs(occurred_at DESC);
