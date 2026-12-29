-- The last two weeks. Release 2.14.0 went out on Thursday 28 May; Halden moved their receiver on Monday 1 June.
INSERT INTO endpoints (customer, url, secret) VALUES
    ('halden', 'http://localhost:4000/hooks', 'whsec_halden_demo'),
    ('fjordkaffe', 'https://fjordkaffe.example/webhooks', 'whsec_fjordkaffe_demo'),
    ('studio-nord', 'https://studio-nord.example/parcelry', 'whsec_studio_nord_demo');

INSERT INTO events (id, customer, type, payload, created_at)
SELECT
    'evt_' || lpad(n::text, 5, '0'),
    customer,
    'shipment.updated',
    jsonb_build_object(
        'id', 'evt_' || lpad(n::text, 5, '0'),
        'type', 'shipment.updated',
        'created_at', to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
        'data', jsonb_build_object(
            'tracking_number', 'PX-' || (48000 + n),
            'status', (ARRAY['picked_up', 'in_transit', 'out_for_delivery', 'delivered'])[1 + n % 4]
        )
    ),
    created_at
FROM (
    SELECT
        n,
        (ARRAY['halden', 'fjordkaffe', 'studio-nord'])[1 + n % 3] AS customer,
        timestamptz '2026-05-20 08:00+00' + n * interval '4 hours' AS created_at
    FROM generate_series(1, 84) AS n
) AS history;

INSERT INTO deliveries (event_id, endpoint_id, signature, status, attempts, last_status_code, next_attempt_at, updated_at)
SELECT
    events.id,
    endpoints.id,
    'sha256=' || encode(sha256((events.id || endpoints.secret)::bytea), 'hex'),
    CASE
        WHEN events.customer = 'halden' AND events.created_at >= '2026-05-28 09:00+00'
            AND events.created_at < '2026-06-01 07:00+00' THEN 'failed'
        ELSE 'delivered'
    END,
    1,
    CASE
        WHEN events.customer = 'halden' AND events.created_at >= '2026-06-01 07:00+00' THEN 308
        WHEN events.customer = 'halden' AND events.created_at >= '2026-05-28 09:00+00' THEN 401
        ELSE 200
    END,
    events.created_at,
    events.created_at + interval '2 seconds'
FROM events
JOIN endpoints ON endpoints.customer = events.customer;
