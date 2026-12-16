"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HeartIcon,
  ListIcon,
  MagnifyingGlassIcon,
  ShoppingBagIcon,
  UserIcon,
} from "@phosphor-icons/react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "New Arrivals", href: "/collections/new" },
  { label: "Women", href: "/collections/women" },
  { label: "Men", href: "/collections/men" },
  { label: "Accessories", href: "/collections/accessories" },
  { label: "Sale", href: "/collections/sale" },
  { label: "Contact", href: "/contact" },
];

const cartCount = 3;

const iconLink = buttonVariants({ variant: "ghost", size: "icon" });

export function SiteHeader() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md supports-backdrop-filter:bg-background/70">
      <div className="hidden border-b border-border bg-secondary text-secondary-foreground sm:block">
        <p className="container-page py-2 text-center text-xs">
          Free nationwide shipping on orders over ฿990 · Subscribe to our newsletter for 10% off
          your first order
        </p>
      </div>

      <div className="container-page flex items-center gap-4 py-3.5">
        <Sheet>
          <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" />}>
            <ListIcon />
            <span className="sr-only">Open menu</span>
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
              <SheetTitle className="font-heading tracking-tight">Menu</SheetTitle>
            </SheetHeader>
            <nav aria-label="Main navigation" className="flex flex-col gap-0.5 px-4">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={cn(
                    "rounded-md px-2.5 py-2.5 text-sm transition-colors hover:bg-muted",
                    isActive(link.href)
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>

        <Link
          href="/"
          className="font-heading text-2xl leading-none font-medium tracking-tight text-foreground"
        >
          CodingThailand
        </Link>

        <nav aria-label="Main navigation" className="ml-6 hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                // The underline grows from the left instead of appearing all at once
                "relative py-1 text-sm transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-200 hover:text-foreground hover:after:scale-x-100",
                isActive(link.href)
                  ? "font-medium text-foreground after:scale-x-100"
                  : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <form
          role="search"
          action="/search"
          className="ml-auto hidden max-w-xs flex-1 items-center md:flex"
        >
          <div className="relative w-full">
            <label htmlFor="site-search" className="sr-only">
              Search products
            </label>
            <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="site-search"
              name="q"
              type="search"
              placeholder="Search clothing, shoes, accessories"
              className="pl-9"
            />
          </div>
        </form>

        {/* These are navigation, so they stay anchors and only borrow the button
            styling — <Button render={<Link/>}> would announce them as buttons */}
        <div className="ml-auto flex items-center gap-0.5 md:ml-2">
          <Link
            href="/search"
            className={cn(iconLink, "md:hidden")}
            aria-label="Search"
          >
            <MagnifyingGlassIcon />
          </Link>
          <Link
            href="/account"
            className={cn(iconLink, "hidden sm:inline-flex")}
            aria-label="My account"
          >
            <UserIcon />
          </Link>
          <Link
            href="/wishlist"
            className={cn(iconLink, "hidden sm:inline-flex")}
            aria-label="Wishlist"
          >
            <HeartIcon />
          </Link>
          <Link
            href="/cart"
            className={cn(iconLink, "relative")}
            aria-label={`Shopping cart, ${cartCount} items`}
          >
            <ShoppingBagIcon />
            <span
              data-numeric
              aria-hidden
              className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground"
            >
              {cartCount}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
