-- Selectable colors per product: [{"name": "...", "hex": "#rrggbb"}], first = default
-- (the color shown in the product photo). An empty array means no color choice.
-- Covered by the existing table grants and RLS policies on public.products.
alter table public.products
  add column colors jsonb not null default '[]'::jsonb,
  add constraint products_colors_is_array check (jsonb_typeof(colors) = 'array');

update public.products p
set colors = v.colors::jsonb
from (values
  ('MacBook Air M3', '[{"name":"เงิน","hex":"#d6d8dc"},{"name":"เทาสเปซเกรย์","hex":"#6e7075"},{"name":"สตาร์ไลท์","hex":"#e8e0d0"},{"name":"ดำมิดไนท์","hex":"#2b303b"}]'),
  ('iPhone 16 Pro', '[{"name":"เบจทราย","hex":"#cdb9a2"},{"name":"เทาธรรมชาติ","hex":"#a8a29a"},{"name":"ขาว","hex":"#f0eee9"},{"name":"ดำ","hex":"#2e2e30"}]'),
  ('Samsung Galaxy S25 Ultra', '[{"name":"ดำ","hex":"#25272f"},{"name":"เทา","hex":"#8a8b8d"},{"name":"ขาวเงิน","hex":"#e4e5e7"}]'),
  ('Sony WH-1000XM5', '[{"name":"ดำ","hex":"#1f2023"},{"name":"เงินแพลทินัม","hex":"#d9d4ca"}]'),
  ('Bose QuietComfort Ultra Headphones', '[{"name":"ครีม","hex":"#e6e0d3"},{"name":"ดำ","hex":"#222224"},{"name":"เทา","hex":"#8d8e90"}]'),
  ('Logitech MX Master 3S', '[{"name":"ดำกราไฟต์","hex":"#2c2e33"},{"name":"เทาอ่อน","hex":"#d5d6d8"}]'),
  ('Dell XPS 13', '[{"name":"เงิน","hex":"#b4b8c0"},{"name":"กราไฟต์","hex":"#4a4d53"}]'),
  ('Samsung Galaxy Buds3 Pro', '[{"name":"เงิน","hex":"#c6cad2"},{"name":"ขาว","hex":"#f4f4f2"}]')
) as v(name, colors)
where p.name = v.name;
