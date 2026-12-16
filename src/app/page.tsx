import Image from "next/image";
import Link from "next/link";
import {
  ArrowClockwiseIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  ChatCircleDotsIcon,
  FingerprintIcon,
  PackageIcon,
} from "@phosphor-icons/react/dist/ssr";

import { buttonVariants } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import { categories, heroSlide, perks, products, promo, stories } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const perkIcons = {
  truck: PackageIcon,
  return: ArrowClockwiseIcon,
  shield: FingerprintIcon,
  support: ChatCircleDotsIcon,
};

export default function Home() {
  const featured = products.slice(0, 4);
  const trending = products.slice(4, 8);
  const [lead, ...rest] = categories;

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="grain relative overflow-hidden border-b border-border">
        <div className="container-page grid gap-12 pt-14 pb-20 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pt-20 lg:pb-28">
          <div className="lg:col-span-5 lg:pr-6">
            <p className="text-overline text-primary">{heroSlide.eyebrow}</p>
            <h1 className="text-display mt-5 text-foreground">{heroSlide.title}</h1>
            <p className="mt-6 max-w-[46ch] text-body-lg text-muted-foreground">
              {heroSlide.description}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
              {/* Styled like a button but still a real link — routing it through
                  <Button render> would stamp role="button" over the anchor */}
              <Link href="/collections/new" className={buttonVariants({ size: "lg" })}>
                {heroSlide.ctaLabel}
                <ArrowRightIcon data-icon="inline-end" />
              </Link>
              <Link
                href="/about"
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
              >
                วิธีที่เราคัดสินค้า
                <ArrowUpRightIcon className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>

            <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-6 border-t border-border pt-8">
              {[
                { value: "2,140", label: "รายการในร้าน" },
                { value: "38", label: "แบรนด์ที่เราไปเยี่ยมมาเอง" },
                { value: "4.7", label: "คะแนนเฉลี่ยจาก 9,318 รีวิว" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd
                    data-numeric
                    className="font-mono text-2xl font-medium tracking-tight text-foreground"
                  >
                    {stat.value}
                  </dd>
                  <p className="mt-1 max-w-[16ch] text-xs text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              ))}
            </dl>
          </div>

          {/* Bleeds past the container on the right so the grid feels off-centre */}
          <div className="relative lg:col-span-7 lg:-mr-12 xl:-mr-20">
            <div className="relative aspect-4/5 overflow-hidden rounded-3xl bg-muted sm:aspect-16/11 lg:aspect-auto lg:h-[min(68dvh,660px)]">
              <Image
                src={heroSlide.image}
                alt={heroSlide.imageAlt}
                fill
                priority
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover"
              />
            </div>

            {/* Overlapping card — gives the block depth instead of one flat rectangle */}
            <figure className="absolute -bottom-8 left-4 hidden w-56 overflow-hidden rounded-2xl bg-card shadow-large sm:block lg:-left-10 lg:w-64">
              <div className="relative aspect-4/3">
                <Image
                  src={promo.image}
                  alt={promo.imageAlt}
                  fill
                  sizes="256px"
                  className="object-cover"
                />
              </div>
              <figcaption className="px-4 py-3">
                <p className="text-overline text-muted-foreground">คอลเลกชันปลายฤดู</p>
                <p className="mt-1 font-heading text-sm font-medium text-foreground">
                  ลดสูงสุด 35% ถึงสิ้นเดือน
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ── Service promises ─────────────────────────────────────────────── */}
      <section aria-label="บริการของเรา" className="border-b border-border bg-muted/40">
        <ul className="container-page grid gap-y-8 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-10 lg:divide-x lg:divide-border">
          {perks.map((perk) => {
            const Icon = perkIcons[perk.icon];
            return (
              <li key={perk.title} className="flex gap-3.5 lg:px-6 lg:first:pl-0 lg:last:pr-0">
                <Icon className="mt-0.5 size-5 shrink-0 text-primary" weight="light" />
                <div>
                  <p className="text-sm font-medium text-foreground">{perk.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{perk.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ── Categories: one lead tile, five supporting ───────────────────── */}
      <section className="container-page pt-20 pb-24 lg:pt-24 lg:pb-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-overline text-muted-foreground">หมวดหมู่</p>
            <h2 className="text-headline mt-3 text-foreground">เริ่มจากสิ่งที่คุณกำลังมองหา</h2>
          </div>
          <Link
            href="/collections"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
          >
            ดูทุกหมวดหมู่
            <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* 1 tall lead tile + 4 small + 1 full-width band = every cell filled,
            without falling back to six identical squares */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[repeat(2,15rem)_11rem]">
          <CategoryTile
            category={lead}
            className="lg:col-span-2 lg:row-span-2"
            sizes="(min-width: 1024px) 46vw, (min-width: 640px) 50vw, 100vw"
            priority
          />
          {rest.map((category, index) => (
            <CategoryTile
              key={category.id}
              category={category}
              className={index === rest.length - 1 ? "lg:col-span-4" : undefined}
              sizes={
                index === rest.length - 1
                  ? "(min-width: 1024px) 92vw, (min-width: 640px) 50vw, 100vw"
                  : "(min-width: 1024px) 23vw, (min-width: 640px) 50vw, 100vw"
              }
            />
          ))}
        </div>
      </section>

      {/* ── Featured: heading sticks to the left while the grid scrolls ──── */}
      <section className="border-y border-border bg-muted/40">
        <div className="container-page grid gap-10 py-20 lg:grid-cols-12 lg:gap-12 lg:py-28">
          <div className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
            <p className="text-overline text-muted-foreground">สัปดาห์นี้</p>
            <h2 className="text-headline mt-3 text-foreground">
              สี่ชิ้นที่ทีมเราหยิบใส่ตะกร้าตัวเองบ่อยที่สุด
            </h2>
            <p className="mt-4 max-w-[42ch] text-body text-muted-foreground">
              เราเลือกจากยอดสั่งซ้ำและรีวิวหลังใช้งานสามเดือน ไม่ใช่จากยอดขายรวมอย่างเดียว
            </p>
            <Link
              href="/collections/featured"
              className={cn(buttonVariants({ variant: "outline" }), "mt-7")}
            >
              ดูสินค้าแนะนำทั้งหมด
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:col-span-8 lg:gap-x-8">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Seasonal promo ───────────────────────────────────────────────── */}
      <section className="container-page py-20 lg:py-28">
        <div className="grain relative overflow-hidden rounded-3xl bg-accent">
          <Image
            src={promo.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 76vw, 100vw"
            className="object-cover opacity-25"
          />
          <div className="relative grid gap-8 px-7 py-14 sm:px-14 sm:py-20 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-overline text-accent-foreground">{promo.eyebrow}</p>
              <h2 className="text-headline mt-4 text-foreground">{promo.title}</h2>
              <p className="mt-5 max-w-[48ch] text-body text-foreground/75">
                {promo.description}
              </p>
              <Link
                href="/collections/sale"
                className={cn(buttonVariants({ size: "lg" }), "mt-8")}
              >
                {promo.ctaLabel}
                <ArrowRightIcon data-icon="inline-end" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trending: a snapping rail, not another four-across grid ──────── */}
      <section className="pb-24 lg:pb-28">
        <div className="container-page flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-overline text-muted-foreground">กำลังเป็นที่นิยม</p>
            <h2 className="text-headline mt-3 text-foreground">คนสั่งซ้ำมากที่สุดใน 30 วัน</h2>
          </div>
          <Link
            href="/collections/trending"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
          >
            ดูทั้งหมด
            <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <ul className="container-page mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:thin] lg:grid lg:grid-cols-4 lg:gap-8 lg:overflow-visible">
          {trending.map((product) => (
            <li
              key={product.id}
              className="w-[68vw] shrink-0 snap-start sm:w-[42vw] lg:w-auto"
            >
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </section>

      {/* ── Journal ──────────────────────────────────────────────────────── */}
      <section className="border-t border-border bg-muted/40">
        <div className="container-page py-20 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-overline text-muted-foreground">บันทึกของร้าน</p>
              <h2 className="text-headline mt-3 text-foreground">เรื่องที่อยู่หลังสินค้า</h2>
            </div>
            <Link
              href="/journal"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
            >
              อ่านทั้งหมด
              <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2">
            {stories.map((story, index) => (
              <article
                key={story.id}
                className={index === 1 ? "group md:mt-16" : "group"}
              >
                <Link href={`/journal/${story.id}`} className="block">
                  <div className="relative aspect-16/10 overflow-hidden rounded-2xl bg-muted">
                    <Image
                      src={story.image}
                      alt={story.imageAlt}
                      fill
                      sizes="(min-width: 768px) 45vw, 100vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="text-overline mt-5 text-primary">{story.kicker}</p>
                  <h3 className="text-subhead mt-2.5 text-foreground underline-offset-4 group-hover:underline">
                    {story.title}
                  </h3>
                  <p className="mt-3 max-w-[52ch] text-body-sm text-muted-foreground">
                    {story.excerpt}
                  </p>
                  <p className="mt-4 text-xs text-muted-foreground">
                    <time dateTime={story.id === "s1" ? "2026-07-12" : "2026-06-28"}>
                      {story.date}
                    </time>
                    <span aria-hidden> · </span>
                    <span data-numeric>อ่าน {story.readingMinutes} นาที</span>
                  </p>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function CategoryTile({
  category,
  className,
  sizes,
  priority,
}: {
  category: (typeof categories)[number];
  className?: string;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <Link
      href={`/collections/${category.id}`}
      className={`group relative isolate flex min-h-56 overflow-hidden rounded-2xl bg-muted transition-shadow duration-200 hover:shadow-large focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none ${className ?? ""}`}
    >
      <Image
        src={category.image}
        alt={category.imageAlt}
        fill
        priority={priority}
        sizes={sizes}
        className="-z-10 object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1C1815]/75 via-[#1C1815]/20 to-transparent"
      />
      <div className="mt-auto flex w-full items-end justify-between gap-3 p-5">
        <div>
          <p className="font-heading text-lg font-medium tracking-tight text-white">
            {category.name}
          </p>
          <p data-numeric className="mt-0.5 text-xs text-white/70">
            {category.itemCount} รายการ
          </p>
        </div>
        <ArrowUpRightIcon className="size-5 shrink-0 text-white/80 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}
