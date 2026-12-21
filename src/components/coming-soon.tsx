import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

/** Stand-in for features that are linked from the layout but not built yet. */
export function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <section className="container-page flex flex-1 items-center py-24 lg:py-32">
      <div className="max-w-xl">
        <p className="text-overline text-primary">เร็ว ๆ นี้</p>
        <h1 className="text-headline mt-4 text-foreground">{title}</h1>
        <p className="mt-5 max-w-[52ch] text-body text-muted-foreground">{description}</p>
        <Link href="/products" className={buttonVariants({ size: "lg", className: "mt-9" })}>
          ดูสินค้าทั้งหมด
        </Link>
      </div>
    </section>
  );
}
