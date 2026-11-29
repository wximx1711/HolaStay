CREATE TABLE moving_packages (
    id UUID PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    description VARCHAR(600) NOT NULL,
    base_price_vnd BIGINT NOT NULL CHECK (base_price_vnd >= 0),
    active BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_moving_packages_active ON moving_packages(active, created_at);
CREATE UNIQUE INDEX uq_moving_package_name ON moving_packages(lower(name));

CREATE TABLE moving_orders (
    id UUID PRIMARY KEY,
    package_id UUID NOT NULL REFERENCES moving_packages(id),
    package_name_snapshot VARCHAR(120) NOT NULL,
    price_vnd_snapshot BIGINT NOT NULL CHECK (price_vnd_snapshot >= 0),
    guest_name VARCHAR(120) NOT NULL,
    guest_email VARCHAR(320) NOT NULL,
    pickup_address VARCHAR(300) NOT NULL,
    dropoff_address VARCHAR(300) NOT NULL,
    desired_at TIMESTAMPTZ NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'REQUESTED' CHECK (status IN ('REQUESTED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    admin_notes VARCHAR(1000),
    handled_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_moving_orders_status ON moving_orders(status, created_at DESC);
CREATE INDEX idx_moving_orders_guest ON moving_orders(guest_email, created_at DESC);
