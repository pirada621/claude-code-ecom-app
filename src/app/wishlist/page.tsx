import type { Metadata } from "next";

import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "รายการโปรด" };

export default function WishlistPage() {
  return (
    <ComingSoon
      title="รายการโปรดกำลังจะมา"
      description="ฟีเจอร์บันทึกสินค้าที่ถูกใจอยู่ระหว่างการพัฒนา ตอนนี้คุณยังเลือกดูสินค้าได้ตามปกติ"
    />
  );
}
