import {
  ClockIcon,
  EnvelopeSimpleIcon,
  MapPinIcon,
  PhoneIcon,
} from "@phosphor-icons/react/dist/ssr";

import { SocialLinks } from "@/components/social-links";
import { SUPPORT_EMAIL } from "@/lib/contact/constants";

const CONTACT_DETAILS: Array<{
  icon: typeof MapPinIcon;
  label: string;
  content: string;
  href?: string;
}> = [
  {
    icon: MapPinIcon,
    label: "ที่อยู่",
    content: "123 ถนนสุขุมวิท แขวงคลองตัน เขตคลองเตย กรุงเทพฯ 10110",
  },
  {
    icon: PhoneIcon,
    label: "เบอร์โทร",
    content: "02-123-4567",
    href: "tel:+6621234567",
  },
  {
    icon: EnvelopeSimpleIcon,
    label: "อีเมล",
    content: SUPPORT_EMAIL,
    href: `mailto:${SUPPORT_EMAIL}`,
  },
  {
    icon: ClockIcon,
    label: "เวลาทำการ",
    content: "จันทร์–ศุกร์ 9:00–18:00 น.",
  },
];

const FAQ_ITEMS = [
  {
    question: "สั่งซื้อแล้วใช้เวลาจัดส่งกี่วัน",
    answer: "จัดส่งภายใน 2-4 วันทำการทั่วประเทศ และฟรีค่าจัดส่งสำหรับคำสั่งซื้อตั้งแต่ ฿990 ขึ้นไป",
  },
  {
    question: "เปลี่ยนหรือคืนสินค้าได้ไหม",
    answer: "เปลี่ยนหรือคืนได้ภายใน 14 วันหลังได้รับสินค้า สินค้าต้องอยู่ในสภาพเดิมพร้อมป้ายครบ",
  },
  {
    question: "ชำระเงินได้ช่องทางไหนบ้าง",
    answer: "รองรับบัตรเครดิต/เดบิต, โอนผ่านธนาคาร, พร้อมเพย์ และเก็บเงินปลายทาง",
  },
  {
    question: "ติดตามสถานะคำสั่งซื้อได้อย่างไร",
    answer: "เข้าหน้า Track Order ด้วยเลขคำสั่งซื้อที่ได้รับทางอีเมลยืนยัน หรือติดต่อเราตามช่องทางด้านบน",
  },
] as const;

export function ContactInfo() {
  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-lg border border-border bg-card p-6 shadow-subtle sm:p-8">
        <h2 className="font-heading text-xl font-medium text-foreground">ข้อมูลติดต่อ</h2>

        <dl className="mt-5 flex flex-col gap-4">
          {CONTACT_DETAILS.map(({ icon: Icon, label, content, href }) => (
            <div key={label} className="flex items-start gap-3">
              <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <dt className="sr-only">{label}</dt>
                <dd className="text-sm text-muted-foreground">
                  {href ? (
                    <a href={href} className="hover:text-primary hover:underline">
                      {content}
                    </a>
                  ) : (
                    content
                  )}
                </dd>
              </div>
            </div>
          ))}
        </dl>

        <div className="mt-6 border-t border-border pt-6">
          <h3 className="text-overline text-muted-foreground">ติดตามเรา</h3>
          <div className="mt-3">
            <SocialLinks size="icon" />
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-6 shadow-subtle sm:p-8">
        <h2 className="font-heading text-xl font-medium text-foreground">คำถามที่พบบ่อย</h2>
        <div className="mt-4 flex flex-col divide-y divide-border">
          {FAQ_ITEMS.map((item) => (
            <details key={item.question} className="group py-3 first:pt-0 last:pb-0">
              <summary className="cursor-pointer list-none rounded-xs text-sm font-medium text-foreground marker:content-none focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/15">
                {item.question}
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
