import {
  FacebookLogoIcon,
  InstagramLogoIcon,
  TiktokLogoIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react/dist/ssr";

import { buttonVariants } from "@/components/ui/button";

export const SOCIAL_LINKS = [
  { icon: FacebookLogoIcon, label: "Facebook", href: "https://facebook.com" },
  { icon: InstagramLogoIcon, label: "Instagram", href: "https://instagram.com" },
  { icon: TiktokLogoIcon, label: "TikTok", href: "https://tiktok.com" },
  { icon: YoutubeLogoIcon, label: "YouTube", href: "https://youtube.com" },
];

export function SocialLinks({ size = "icon-sm" }: { size?: "icon-sm" | "icon" }) {
  return (
    <div className="flex items-center gap-0.5">
      {SOCIAL_LINKS.map(({ icon: Icon, label, href }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={`${label} (opens in a new tab)`}
          className={buttonVariants({ variant: "ghost", size })}
        >
          <Icon />
        </a>
      ))}
    </div>
  );
}
