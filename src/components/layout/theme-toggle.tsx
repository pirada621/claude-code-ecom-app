"use client";

import { MoonIcon, SunIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { THEME_STORAGE_KEY } from "@/lib/theme";

// Which icon shows is decided by CSS from the class on <html>, so the server and
// the browser render the same markup and there is no theme state to keep in sync.
export function ThemeToggle() {
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, dark ? "dark" : "light");
    } catch {
      // Storage can be blocked; the choice then lasts until the next reload.
    }
  }

  return (
    <Button variant="ghost" size="icon" className="max-sm:size-9 max-[359px]:size-8!" onClick={toggle} aria-label="สลับโหมดมืด/สว่าง">
      <MoonIcon className="dark:hidden" />
      <SunIcon className="hidden dark:block" />
    </Button>
  );
}
