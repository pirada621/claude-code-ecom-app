import type { Metadata } from "next";

import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "ตะกร้าสินค้า" };

export default function CartPage() {
  return (
    <ComingSoon
      title="ตะกร้าสินค้ากำลังจะมา"
      description="เรากำลังพัฒนาระบบตะกร้าสินค้าและการสั่งซื้อ ตอนนี้คุณยังเลือกดูสินค้าได้ตามปกติ"
    />
  );
}
