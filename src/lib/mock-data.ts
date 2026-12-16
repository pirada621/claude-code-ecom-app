export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  badge?: "ใหม่" | "ลดราคา" | "ขายดี";
  image: string;
  imageAlt: string;
};

export type Category = {
  id: string;
  name: string;
  itemCount: number;
  image: string;
  imageAlt: string;
};

/** Picsum stands in for the real product photography. Seeds are stable so the
 *  same product keeps the same picture between renders. */
const photo = (seed: string, w: number, h: number) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

export const categories: Category[] = [
  {
    id: "women",
    name: "แฟชั่นผู้หญิง",
    itemCount: 128,
    image: photo("marche-women", 600, 750),
    imageAlt: "ผู้หญิงสวมเสื้อโค้ทยาวสีครีมเดินอยู่ริมถนน",
  },
  {
    id: "men",
    name: "แฟชั่นผู้ชาย",
    itemCount: 96,
    image: photo("marche-men", 600, 750),
    imageAlt: "ผู้ชายสวมเสื้อเชิ้ตลินินยืนพิงกำแพงอิฐ",
  },
  {
    id: "shoes",
    name: "รองเท้า",
    itemCount: 64,
    image: photo("marche-shoes", 600, 750),
    imageAlt: "รองเท้าผ้าใบหนังสีขาววางบนพื้นไม้",
  },
  {
    id: "bags",
    name: "กระเป๋า",
    itemCount: 42,
    image: photo("marche-bags", 600, 750),
    imageAlt: "กระเป๋าสะพายหนังสีน้ำตาลแขวนอยู่บนราว",
  },
  {
    id: "accessories",
    name: "เครื่องประดับ",
    itemCount: 57,
    image: photo("marche-accessories", 600, 750),
    imageAlt: "แว่นกันแดดและนาฬิกาข้อมือวางเรียงบนผ้าลินิน",
  },
  {
    id: "beauty",
    name: "ความงาม",
    itemCount: 83,
    image: photo("marche-beauty", 600, 750),
    imageAlt: "ขวดเซรั่มบำรุงผิวตั้งอยู่ข้างช่อดอกไม้แห้ง",
  },
];

export const products: Product[] = [
  {
    id: "p1",
    name: "เสื้อโค้ทขนสัตว์ทรงโอเวอร์ไซส์",
    category: "แฟชั่นผู้หญิง",
    price: 2490,
    compareAtPrice: 3290,
    rating: 4.8,
    reviewCount: 214,
    badge: "ลดราคา",
    image: photo("marche-p1", 800, 1000),
    imageAlt: "เสื้อโค้ทขนสัตว์ทรงโอเวอร์ไซส์สีเทาแขวนบนไม้แขวนเสื้อ",
  },
  {
    id: "p2",
    name: "รองเท้าผ้าใบมินิมอล สีขาว",
    category: "รองเท้า",
    price: 1590,
    rating: 4.6,
    reviewCount: 389,
    badge: "ขายดี",
    image: photo("marche-p2", 800, 1000),
    imageAlt: "รองเท้าผ้าใบสีขาวทรงมินิมอลวางคู่กันบนพื้นเรียบ",
  },
  {
    id: "p3",
    name: "กระเป๋าสะพายหนังแท้",
    category: "กระเป๋า",
    price: 3990,
    rating: 4.9,
    reviewCount: 152,
    image: photo("marche-p3", 800, 1000),
    imageAlt: "กระเป๋าสะพายหนังแท้สีน้ำตาลเข้มพร้อมสายปรับระดับ",
  },
  {
    id: "p4",
    name: "เสื้อเชิ้ตลินินผู้ชาย",
    category: "แฟชั่นผู้ชาย",
    price: 890,
    compareAtPrice: 1190,
    rating: 4.4,
    reviewCount: 98,
    badge: "ลดราคา",
    image: photo("marche-p4", 800, 1000),
    imageAlt: "เสื้อเชิ้ตลินินแขนยาวสีฟ้าอ่อนพับวางบนโต๊ะไม้",
  },
  {
    id: "p5",
    name: "แว่นกันแดดทรงคลาสสิก",
    category: "เครื่องประดับ",
    price: 1290,
    rating: 4.7,
    reviewCount: 76,
    badge: "ใหม่",
    image: photo("marche-p5", 800, 1000),
    imageAlt: "แว่นกันแดดกรอบอะซิเตทสีน้ำตาลวางบนพื้นทราย",
  },
  {
    id: "p6",
    name: "เซรั่มบำรุงผิวหน้า วิตามินซี",
    category: "ความงาม",
    price: 690,
    rating: 4.5,
    reviewCount: 431,
    badge: "ขายดี",
    image: photo("marche-p6", 800, 1000),
    imageAlt: "ขวดแก้วเซรั่มวิตามินซีพร้อมหลอดหยดวางบนหินอ่อน",
  },
  {
    id: "p7",
    name: "นาฬิกาข้อมือสายหนัง",
    category: "เครื่องประดับ",
    price: 4590,
    compareAtPrice: 5990,
    rating: 4.9,
    reviewCount: 63,
    badge: "ลดราคา",
    image: photo("marche-p7", 800, 1000),
    imageAlt: "นาฬิกาข้อมือหน้าปัดกลมสายหนังสีน้ำตาลวางบนสมุดปกหนัง",
  },
  {
    id: "p8",
    name: "กางเกงยีนส์ทรงสลิม",
    category: "แฟชั่นผู้ชาย",
    price: 1090,
    rating: 4.3,
    reviewCount: 187,
    image: photo("marche-p8", 800, 1000),
    imageAlt: "กางเกงยีนส์ทรงสลิมสีน้ำเงินเข้มพับวางซ้อนกัน",
  },
];

export const heroSlide = {
  eyebrow: "คอลเลกชันใหม่ ฤดูฝน 2026",
  title: "เสื้อผ้าที่อยู่กับคุณได้นานกว่าหนึ่งฤดู",
  description:
    "เราคัดเสื้อผ้า รองเท้า และเครื่องประดับ 2,140 รายการจากช่างฝีมือไทยและโรงงานที่เราไปเยี่ยมมาเอง ทุกชิ้นผ่านการลองใส่จริงก่อนขึ้นร้าน",
  ctaLabel: "ดูคอลเลกชันใหม่",
  image: photo("marche-hero", 1400, 1600),
  imageAlt: "นางแบบสวมเสื้อโค้ทสีดินเผายืนอยู่หน้าผนังปูนเปลือย",
};

export const perks = [
  {
    title: "ส่งฟรีเมื่อซื้อครบ 990 บาท",
    description: "กรุงเทพฯ และปริมณฑลได้รับภายใน 2 วันทำการ",
    icon: "truck" as const,
  },
  {
    title: "คืนได้ภายใน 30 วัน",
    description: "เราจ่ายค่าส่งคืนให้ ไม่ต้องอธิบายเหตุผล",
    icon: "return" as const,
  },
  {
    title: "ชำระเงินผ่านระบบที่เข้ารหัส",
    description: "รองรับบัตรเครดิต พร้อมเพย์ และวอลเล็ตหลัก",
    icon: "shield" as const,
  },
  {
    title: "ทีมงานตอบทุกวัน 09:00–21:00",
    description: "แชทกับคนจริงที่รู้จักสินค้าทุกชิ้นในร้าน",
    icon: "support" as const,
  },
];

/** The seasonal promo block that used to be a flat black slab. */
export const promo = {
  eyebrow: "ถึง 31 สิงหาคม",
  title: "ลดสูงสุด 35% ทั้งคอลเลกชันปลายฤดู",
  description:
    "ชิ้นที่เหลือจากคอลเลกชันฤดูร้อนลดราคาแล้ว จำนวนจำกัดตามไซซ์ที่ยังมีในสต็อก",
  ctaLabel: "ดูสินค้าลดราคา",
  image: photo("marche-promo", 1200, 900),
  imageAlt: "ราวแขวนเสื้อผ้าฤดูร้อนในร้านที่มีแสงแดดส่องผ่านหน้าต่าง",
};

export type Story = {
  id: string;
  kicker: string;
  title: string;
  excerpt: string;
  date: string;
  readingMinutes: number;
  image: string;
  imageAlt: string;
};

export const stories: Story[] = [
  {
    id: "s1",
    kicker: "เบื้องหลังการผลิต",
    title: "สามวันในโรงย้อมครามที่สกลนคร",
    excerpt:
      "เราตามช่างย้อมไปดูตั้งแต่การก่อหม้อครามจนถึงผ้าผืนสุดท้าย และได้คำตอบว่าทำไมสีครามแท้ถึงไม่มีวันเหมือนกันสองผืน",
    date: "12 กรกฎาคม 2026",
    readingMinutes: 7,
    image: photo("marche-story-1", 900, 700),
    imageAlt: "ช่างย้อมกำลังจุ่มผ้าลงในหม้อครามในโรงย้อม",
  },
  {
    id: "s2",
    kicker: "คู่มือการดูแล",
    title: "ซักเสื้อลินินยังไงให้ไม่ยับจนใส่ไม่ได้",
    excerpt:
      "อุณหภูมิน้ำ ปริมาณผงซักฟอก และจังหวะที่ควรเอาออกจากเครื่อง สามอย่างนี้ตัดสินว่าเสื้อลินินของคุณจะอยู่ได้กี่ปี",
    date: "28 มิถุนายน 2026",
    readingMinutes: 4,
    image: photo("marche-story-2", 900, 700),
    imageAlt: "เสื้อลินินสีขาวตากอยู่บนราวไม้กลางแสงแดด",
  },
];
