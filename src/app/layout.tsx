import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  Geist,
  Geist_Mono,
  Noto_Sans_Thai,
  Noto_Serif_Thai,
} from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getCategories } from "@/lib/products/data";
import { themeScript } from "@/lib/theme";

// CodingThailand type stack: Fraunces for editorial headlines, Geist for body copy,
// Geist Mono for prices and order numbers. None of the latin faces ship Thai
// glyphs, so a matching Thai face is chained behind each one in globals.css —
// Noto Serif Thai under the serif, Noto Sans Thai under the sans.
const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--font-fraunces",
});

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

const notoSerifThai = Noto_Serif_Thai({
  subsets: ["thai"],
  variable: "--font-thai-serif",
});

const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai"],
  variable: "--font-thai-sans",
});

// The menus read categories from Supabase, and static pages would otherwise
// freeze them at build time. Re-fetch at most once an hour so a new category
// shows up without a redeploy.
export const revalidate = 3600;

const siteUrl = "https://codingthailand.example.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "CodingThailand — Fashion & Lifestyle Online Store",
    template: "%s · CodingThailand",
  },
  description:
    "An online store bringing together quality fashion, accessories, and lifestyle goods at prices you can reach.",
  keywords: ["fashion", "clothing", "accessories", "online shopping", "CodingThailand"],
  openGraph: {
    type: "website",
    locale: "th_TH",
    siteName: "CodingThailand",
    title: "CodingThailand — Fashion & Lifestyle Online Store",
    description:
      "Curated clothing, shoes, and accessories from Thai and international brands. Free shipping on orders over ฿990.",
    images: [
      {
        url: "https://picsum.photos/seed/codingthailand-og/1200/630",
        width: 1200,
        height: 630,
        alt: "CodingThailand clothing and accessories collection",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CodingThailand — Fashion & Lifestyle Online Store",
    description:
      "Curated clothing, shoes, and accessories from Thai and international brands.",
    images: ["https://picsum.photos/seed/codingthailand-og/1200/630"],
  },
};

// Browser chrome colour. color-scheme itself is set in globals.css, where it can
// follow the theme toggle.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF7F2" },
    { media: "(prefers-color-scheme: dark)", color: "#16130F" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The menus are built from the real categories. A Supabase outage must not take
  // every page down with it, so fall back to menus without category links.
  const categories = await getCategories().catch(() => []);

  return (
    <html
      lang="th"
      // The theme script adds "dark" to this element before React hydrates.
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        "font-sans",
        fraunces.variable,
        geistSans.variable,
        geistMono.variable,
        notoSerifThai.variable,
        notoSansThai.variable
      )}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <TooltipProvider>
          <a
            href="#main"
            className="skip-link rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background shadow-large"
          >
            Skip to main content
          </a>
          <SiteHeader categories={categories} />
          <main id="main" className="flex flex-1 flex-col">
            {children}
          </main>
          <SiteFooter categories={categories} />
        </TooltipProvider>
      </body>
    </html>
  );
}
