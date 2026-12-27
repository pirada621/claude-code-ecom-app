-- Search keywords (synonyms, Thai spellings, brands), comma separated.
-- Covered by the existing table grants and RLS policies on public.products.
alter table public.products add column tags text not null default '';

update public.products p
set tags = v.tags
from (values
  ('Samsung Galaxy S25', 'มือถือ,โทรศัพท์,smartphone,phone,android,แอนดรอยด์,ซัมซุง,กาแล็กซี่,กาแลคซี่'),
  ('Samsung Galaxy S25 Ultra', 'มือถือ,โทรศัพท์,smartphone,phone,android,แอนดรอยด์,ซัมซุง,กาแล็กซี่,กาแลคซี่'),
  ('iPhone 16 Pro', 'มือถือ,โทรศัพท์,smartphone,phone,ios,apple,แอปเปิล,แอปเปิ้ล,ไอโฟน'),
  ('iPhone 16', 'มือถือ,โทรศัพท์,smartphone,phone,ios,apple,แอปเปิล,แอปเปิ้ล,ไอโฟน'),
  ('Google Pixel 9 Pro', 'มือถือ,โทรศัพท์,smartphone,phone,android,แอนดรอยด์,กูเกิล,พิกเซล'),
  ('Xiaomi 15', 'มือถือ,โทรศัพท์,smartphone,phone,android,แอนดรอยด์,เสียวหมี่'),
  ('MacBook Air M3', 'โน้ตบุ๊ก,โน้ตบุ๊ค,โน๊ตบุ๊ค,คอมพิวเตอร์,laptop,notebook,apple,แอปเปิล,แอปเปิ้ล,แมคบุ๊ค,แมคบุ๊ก'),
  ('MacBook Pro 14 M4', 'โน้ตบุ๊ก,โน้ตบุ๊ค,โน๊ตบุ๊ค,คอมพิวเตอร์,laptop,notebook,apple,แอปเปิล,แอปเปิ้ล,แมคบุ๊ค,แมคบุ๊ก'),
  ('ASUS Zenbook 14 OLED', 'โน้ตบุ๊ก,โน้ตบุ๊ค,โน๊ตบุ๊ค,คอมพิวเตอร์,laptop,notebook,เอซุส'),
  ('AirPods Pro 2', 'headphone,earbuds,บลูทูธ,ไร้สาย,apple,แอปเปิล,แอปเปิ้ล,แอร์พอด'),
  ('Sony WH-1000XM5', 'headphone,ครอบหู,บลูทูธ,ไร้สาย,โซนี่'),
  ('Bose QuietComfort Ultra Headphones', 'headphone,ครอบหู,บลูทูธ,ไร้สาย,โบส'),
  ('iPad Air M2', 'tablet,apple,แอปเปิล,แอปเปิ้ล,ไอแพด'),
  ('iPad Pro M4 11 นิ้ว', 'tablet,apple,แอปเปิล,แอปเปิ้ล,ไอแพด'),
  ('iPad mini', 'tablet,apple,แอปเปิล,แอปเปิ้ล,ไอแพด'),
  ('Samsung Galaxy Tab S10', 'tablet,android,แอนดรอยด์,ซัมซุง,กาแล็กซี่,กาแลคซี่'),
  ('Xiaomi Pad 7', 'tablet,android,แอนดรอยด์,เสียวหมี่'),
  ('พาวเวอร์แบงก์ 20,000mAh', 'แบตสำรอง,แบตเตอรี่สำรอง,powerbank,power bank,เพาเวอร์แบงค์,พาวเวอร์แบงค์'),
  ('เคสโทรศัพท์ซิลิโคน สีดำด้าน', 'case,เคสมือถือ,ซองมือถือ'),
  ('สาย USB-C to USB-C 1 เมตร', 'สายชาร์จ,cable,type-c,ไทป์ซี'),
  ('Logitech MX Master 3S', 'เมาส์,mouse,ไร้สาย,โลจิเทค'),
  ('อะแดปเตอร์ชาร์จเร็ว GaN 65W', 'ที่ชาร์จ,หัวชาร์จ,adapter,charger')
) as v(name, tags)
where p.name = v.name;
