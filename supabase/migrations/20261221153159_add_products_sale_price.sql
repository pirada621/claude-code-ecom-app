alter table public.products
  add column sale_price numeric,
  add constraint products_sale_price_check
    check (sale_price is null or (sale_price >= 0 and price is not null and sale_price < price));

comment on column public.products.sale_price is 'Discounted price. NULL means the product is not on sale. Must be lower than price.';
