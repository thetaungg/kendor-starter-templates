CREATE TABLE endpoints (
    id serial PRIMARY KEY,
    customer text NOT NULL UNIQUE,
    url text NOT NULL,
    secret text NOT NULL
);

CREATE TABLE events (
    id text PRIMARY KEY,
    customer text NOT NULL,
    type text NOT NULL,
    payload jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE deliveries (
    id serial PRIMARY KEY,
    event_id text NOT NULL REFERENCES events (id),
    endpoint_id int NOT NULL REFERENCES endpoints (id),
    signature text NOT NULL,
    -- pending, delivered or failed
    status text NOT NULL DEFAULT 'pending',
    attempts int NOT NULL DEFAULT 0,
    last_status_code int,
    next_attempt_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ON deliveries (next_attempt_at) WHERE status = 'pending';
