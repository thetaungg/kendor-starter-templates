-- 20,000 customers, 200,000 orders and 1,000,000 order lines, the same on every run.
CREATE TABLE customers (
    id int PRIMARY KEY,
    name text NOT NULL,
    email text NOT NULL
);

CREATE TABLE orders (
    id int PRIMARY KEY,
    customer_id int NOT NULL REFERENCES customers (id),
    status text NOT NULL,
    created_at timestamptz NOT NULL
);

CREATE TABLE order_lines (
    id int PRIMARY KEY,
    order_id int NOT NULL REFERENCES orders (id),
    product text NOT NULL,
    quantity int NOT NULL,
    unit_price_cents int NOT NULL
);

INSERT INTO customers
SELECT n, 'Restaurant ' || n, CASE WHEN n % 5 = 0 THEN 'Customer' ELSE 'customer' END || n || '@example.com'
FROM generate_series(1, 20000) AS n;

-- About 270 orders a day until the end of June 2026. Every tenth shares its second with the one before.
INSERT INTO orders
SELECT
    n,
    1 + (n::bigint * 7919 % 20000)::int,
    (ARRAY['delivered', 'delivered', 'delivered', 'packed', 'cancelled'])[1 + n % 5],
    timestamptz '2026-07-01 00:00+00' - (200000 - (n - CASE WHEN n % 10 = 0 THEN 1 ELSE 0 END)) * interval '317 seconds'
FROM generate_series(1, 200000) AS n;

INSERT INTO order_lines
SELECT
    n,
    1 + (n::bigint * 104729 % 200000)::int,
    (ARRAY['Tomatoes', 'Flour', 'Olive oil', 'Basil', 'Lemons', 'Rice'])[1 + n % 6],
    1 + n % 9,
    150 + (n % 40) * 25
FROM generate_series(1, 1000000) AS n;

ANALYZE;
