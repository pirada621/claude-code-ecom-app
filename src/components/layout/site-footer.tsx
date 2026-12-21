import Link from "next/link";

import { NewsletterForm } from "@/components/newsletter-form";
import { SocialLinks } from "@/components/social-links";
import { Separator } from "@/components/ui/separator";
import type { ProductCategory } from "@/lib/products/types";

// Two columns, not four. Everything that used to be a third column of
// company links now lives in the legal row where people actually look for it.
const helpColumn = {
  title: "Help",
  links: [
    { label: "Track Order", href: "/orders" },
    { label: "Shipping", href: "/help/shipping" },
    { label: "Returns", href: "/help/returns" },
    { label: "Contact Us", href: "/contact" },
  ],
};

const legalLinks = [
  { label: "About Us", href: "/about" },
  { label: "Privacy Policy", href: "/legal/privacy" },
  { label: "Terms of Use", href: "/legal/terms" },
  { label: "Cookie Policy", href: "/legal/cookies" },
];

export function SiteFooter({ categories }: { categories: ProductCategory[] }) {
  const footerColumns = [
    {
      title: "Shop",
      links: [
        { label: "New Arrivals", href: "/collections/new" },
        ...categories.map((category) => ({
          label: category.name,
          href: `/collections/${category.id}`,
        })),
        { label: "Sale", href: "/collections/sale" },
      ],
    },
    helpColumn,
  ];

  return (
    <footer className="border-t border-border bg-background">
      <div className="container-page py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-4">
            <Link
              href="/"
              className="font-heading text-2xl leading-none font-medium tracking-tight text-foreground"
            >
              CodingThailand
            </Link>
            <p className="max-w-[42ch] text-body-sm text-muted-foreground">
              An online store bringing together quality fashion, accessories, and lifestyle goods
              at prices you can reach.
            </p>
            <div className="mt-1">
              <SocialLinks />
            </div>
          </div>

          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title} className="lg:col-span-2">
              <h2 className="text-overline text-muted-foreground">{column.title}</h2>
              <ul className="mt-4 flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-foreground/80 underline-offset-4 transition-colors hover:text-primary hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="lg:col-span-4">
            <h2 className="text-overline text-muted-foreground">Newsletter</h2>
            <p className="mt-4 max-w-[34ch] text-sm text-muted-foreground">
              Twice a month. New arrivals and discounts only. Unsubscribe anytime.
            </p>
            <div className="mt-4">
              <NewsletterForm />
            </div>
          </div>
        </div>

        <Separator className="my-12" />

        <div className="flex flex-col-reverse items-start gap-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 CodingThailand · E-Commerce Registration No. 0105566041827</p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {legalLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="underline-offset-4 transition-colors hover:text-foreground hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
