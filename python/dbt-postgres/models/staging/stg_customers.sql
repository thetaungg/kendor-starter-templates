select
    id as customer_id,
    lower(trim(email)) as email,
    upper(country) as country,
    signed_up_on
from {{ ref('raw_customers') }}
