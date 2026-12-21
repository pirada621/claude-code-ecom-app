import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";

import { buttonVariants } from "@/components/ui/button";
import { getCategories } from "@/lib/products/data";

export const metadata: Metadata = {
  title: "ไม่พบหน้าที่คุณกำลังหา",
};

export default async function NotFound() {
  // Suggestions come from the real categories; skip them if they cannot be loaded.
  const categories = await getCategories().catch(() => []);

  return (
    // grain lives on the full-bleed element — on the padded container it would
    // draw a visible seam where the texture stops
    <section className="grain flex flex-1 items-center py-24 lg:py-32">
      <div className="container-page">
        <div className="max-w-2xl">
          <p
            data-numeric
            className="font-mono text-sm tracking-widest text-primary"
          >
            404
          </p>
          <h1 className="text-headline mt-4 text-foreground">
            หน้านี้ไม่อยู่แล้ว หรือไม่เคยมีตั้งแต่แรก
          </h1>
          <p className="mt-5 max-w-[52ch] text-body text-muted-foreground">
            ลิงก์อาจหมดอายุหลังจากสินค้าขายหมด
            ลองกลับไปหน้าแรกหรือเริ่มจากหมวดหมู่ด้านล่างก็ได้
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/" className={buttonVariants({ size: "lg" })}>
              <ArrowLeftIcon data-icon="inline-start" />
              กลับไปหน้าแรก
            </Link>
            <Link
              href="/contact"
              className="text-sm font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
            >
              แจ้งลิงก์เสียให้เราทราบ
            </Link>
          </div>

          {categories.length > 0 && (
            <div className="mt-14 border-t border-border pt-8">
              <h2 className="text-overline text-muted-foreground">
                เริ่มจากตรงนี้ก็ได้
              </h2>
              <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/collections/${category.id}`}
                      className="group flex items-center justify-between border-b border-border py-2.5 text-sm text-foreground transition-colors hover:text-primary"
                    >
                      {category.name}
                      <ArrowRightIcon className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
