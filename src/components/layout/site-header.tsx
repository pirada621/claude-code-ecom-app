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

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { ProductCategory } from "@/lib/products/types";
import { cn } from "@/lib/utils";

// There is no cart yet, so the badge stays hidden instead of showing a made-up count.
const cartCount = 0;

const iconLink = buttonVariants({ variant: "ghost", size: "icon", className: "max-sm:size-9 max-[359px]:size-8!" });

export function SiteHeader({ categories }: { categories: ProductCategory[] }) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const navLinks = [
    { label: "New Arrivals", href: "/collections/new" },
    ...categories.map((category) => ({
      label: category.name,
      href: `/collections/${category.id}`,
    })),
    { label: "Sale", href: "/collections/sale" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-secondary/95 backdrop-blur-md supports-backdrop-filter:bg-secondary/90">
      <div className="hidden border-b border-border bg-secondary text-secondary-foreground sm:block">
        <p className="container-page py-2 text-center text-xs">
          Free nationwide shipping on orders over ฿990 · Subscribe to our newsletter for 10% off
          your first order
        </p>
      </div>

      <div className="container-page flex items-center gap-2 py-3.5 sm:gap-4">
        <Sheet>
          <SheetTrigger render={<Button variant="ghost" size="icon" className="max-sm:size-9 max-[359px]:size-8! xl:hidden" />}>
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
          className="font-heading text-lg leading-none font-medium tracking-tight text-foreground sm:text-2xl"
        >
          CodingThailand
        </Link>

        <nav aria-label="Main navigation" className="ml-6 hidden items-center gap-6 xl:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                // The underline grows from the left instead of appearing all at once
                "relative py-1 text-sm whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-200 hover:text-foreground hover:after:scale-x-100",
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
          action="/products"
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
              placeholder="ค้นหาสินค้า"
              className="pl-9"
            />
          </div>
        </form>

        {/* These are navigation, so they stay anchors and only borrow the button
            styling — <Button render={<Link/>}> would announce them as buttons */}
        <div className="ml-auto flex items-center gap-0.5 md:ml-2">
          <Link
            href="/products"
            className={cn(iconLink, "md:hidden")}
            aria-label="Search"
          >
            <MagnifyingGlassIcon />
          </Link>
          <ThemeToggle />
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
            aria-label={cartCount > 0 ? `Shopping cart, ${cartCount} items` : "Shopping cart"}
          >
            <ShoppingBagIcon />
            {cartCount > 0 && (
              <span
                data-numeric
                aria-hidden
                className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground"
              >
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
