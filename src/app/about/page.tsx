import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  HandshakeIcon,
  LeafIcon,
  SparkleIcon,
} from "@phosphor-icons/react/dist/ssr";

import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "เกี่ยวกับเรา",
};

const STATS = [
  { label: "ก่อตั้งเมื่อ", value: "ปี 2018" },
  { label: "ลูกค้าที่ไว้วางใจ", value: "50,000+" },
  { label: "สินค้าในร้าน", value: "1,200+ รายการ" },
  { label: "จัดส่งครอบคลุม", value: "77 จังหวัด" },
] as const;

const VALUES = [
  {
    icon: SparkleIcon,
    title: "คุณภาพต้องมาก่อน",
    description:
      "คัดสรรสินค้าทุกชิ้นจากแบรนด์ไทยและต่างประเทศที่ผ่านการตรวจสอบคุณภาพ ก่อนจะถึงมือลูกค้า",
  },
  {
    icon: HandshakeIcon,
    title: "ไว้ใจได้ทุกคำสั่งซื้อ",
    description:
      "โปร่งใสตั้งแต่ราคาไปจนถึงสถานะจัดส่ง พร้อมทีมบริการลูกค้าที่พร้อมช่วยเหลือทุกวันทำการ",
  },
  {
    icon: LeafIcon,
    title: "เติบโตอย่างยั่งยืน",
    description:
      "ร่วมมือกับผู้ผลิตที่ใส่ใจสิ่งแวดล้อม และใช้บรรจุภัณฑ์ที่ย่อยสลายได้ในทุกการจัดส่ง",
  },
] as const;

export default function AboutPage() {
  return (
    <>
      <section className="container-page py-10 lg:py-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="text-overline text-primary">เรื่องราวของเรา</p>
            <h1 className="mt-3 text-display text-foreground">เกี่ยวกับ CodingThailand</h1>
            <p className="mt-6 max-w-[52ch] text-body-lg text-muted-foreground">
              เราเริ่มต้นจากทีมเล็ก ๆ ที่อยากให้คนไทยเข้าถึงแฟชั่นและไลฟ์สไตล์ดี ๆ ได้ง่ายขึ้น
              วันนี้ CodingThailand เติบโตเป็นร้านค้าออนไลน์ที่รวบรวมเสื้อผ้า รองเท้า และเครื่องประดับ
              คุณภาพ ในราคาที่ทุกคนเอื้อมถึง
            </p>
            <Link
              href="/products"
              className={buttonVariants({ variant: "outline", className: "mt-8" })}
            >
              ดูสินค้าทั้งหมด
            </Link>
          </div>

          <div className="relative aspect-4/3 overflow-hidden rounded-2xl shadow-medium">
            <Image
              src="https://picsum.photos/seed/codingthailand-about-hero/960/720"
              alt="ทีมงาน CodingThailand"
              fill
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="container-page grid grid-cols-2 gap-8 py-10 lg:grid-cols-4 lg:py-12">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center lg:text-left">
              <p className="font-heading text-3xl font-medium text-foreground">{stat.value}</p>
              <p className="mt-1 text-body-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-14 lg:py-20">
        <div className="mx-auto max-w-[68ch] text-center">
          <h2 className="text-headline text-foreground">พันธกิจของเรา</h2>
          <p className="mt-4 text-body-lg text-muted-foreground">
            ทำให้การช้อปปิ้งออนไลน์เป็นเรื่องง่าย น่าเชื่อถือ และคุ้มค่าสำหรับทุกคน
            ตั้งแต่การเลือกสินค้า การชำระเงิน ไปจนถึงสินค้าถึงมือลูกค้า
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {VALUES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-lg border border-border bg-card p-6 shadow-subtle sm:p-8"
            >
              <Icon aria-hidden className="size-8 text-primary" />
              <h3 className="mt-4 font-heading text-lg font-medium text-foreground">{title}</h3>
              <p className="mt-2 text-body-sm text-muted-foreground">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <Separator />

      <section className="container-page py-14 text-center lg:py-20">
        <h2 className="text-headline text-foreground">พร้อมช้อปกับเราหรือยัง?</h2>
        <p className="mx-auto mt-4 max-w-[48ch] text-body text-muted-foreground">
          สำรวจคอลเลกชันล่าสุดของเรา หรือติดต่อทีมงานได้ทุกเมื่อหากมีคำถาม
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/products" className={buttonVariants({ variant: "default" })}>
            เริ่มช้อปปิ้ง
          </Link>
          <Link href="/contact" className={buttonVariants({ variant: "outline" })}>
            ติดต่อเรา
          </Link>
        </div>
      </section>
    </>
  );
}
