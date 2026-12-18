-- Paperleaf's support data, as their help desk exports it. Runs once, when the database is first created.

CREATE TABLE customers (
    id integer PRIMARY KEY,
    company text NOT NULL,
    contact_name text NOT NULL,
    contact_email text NOT NULL,
    country text NOT NULL,
    -- free | starter | business | enterprise
    plan text NOT NULL,
    seats integer NOT NULL
);

-- Closed tickets carry the category and priority a support agent gave them. New ones have none yet.
CREATE TABLE tickets (
    id integer PRIMARY KEY,
    customer_id integer NOT NULL REFERENCES customers (id),
    subject text NOT NULL,
    body text NOT NULL,
    -- email | widget | chat
    channel text NOT NULL,
    created_at timestamptz NOT NULL,
    -- new | closed
    status text NOT NULL,
    agent_category text,
    agent_priority text
);

-- What your triage decided. Yours to change.
CREATE TABLE triage_results (
    ticket_id integer PRIMARY KEY REFERENCES tickets (id),
    category text NOT NULL,
    priority text NOT NULL,
    team text NOT NULL,
    reason text NOT NULL DEFAULT '',
    model text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
