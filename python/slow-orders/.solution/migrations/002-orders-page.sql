-- The newest orders, and one day of them. `id` breaks ties, like the page does.
CREATE INDEX orders_created_at_id_idx ON orders (created_at DESC, id DESC);

-- One customer's orders, already in the page's order.
CREATE INDEX orders_customer_idx ON orders (customer_id, created_at DESC, id DESC);

CREATE INDEX customers_lower_email_idx ON customers (lower(email));

-- PostgreSQL doesn't index a foreign key by itself. The price and quantity ride along for the total.
CREATE INDEX order_lines_order_idx ON order_lines (order_id) INCLUDE (quantity, unit_price_cents);
