import type { Metadata } from "next";

import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "บัญชีของฉัน" };

export default function AccountPage() {
  return (
    <ComingSoon
      title="บัญชีผู้ใช้กำลังจะมา"
      description="ระบบสมัครสมาชิกและเข้าสู่ระบบอยู่ระหว่างการพัฒนา ตอนนี้คุณยังเลือกดูสินค้าได้ตามปกติ"
    />
  );
}
