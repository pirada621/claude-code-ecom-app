import type { Metadata } from "next";

import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "ติดตามคำสั่งซื้อ" };

export default function OrdersPage() {
  return (
    <ComingSoon
      title="ติดตามคำสั่งซื้อกำลังจะมา"
      description="ระบบติดตามสถานะคำสั่งซื้ออยู่ระหว่างการพัฒนา หากมีคำถามเกี่ยวกับคำสั่งซื้อ ติดต่อเราได้ที่หน้าติดต่อเรา"
    />
  );
}
