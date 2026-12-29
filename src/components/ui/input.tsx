import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

// Shared with plain (non-Base UI) text fields, e.g. contact-form.tsx, which
// can't use `Input` itself because InputPrimitive warns when `defaultValue`
// changes after mount — but should still look identical.
export const fieldClassName =
  "w-full min-w-0 rounded-md border-[1.5px] border-input bg-card px-4 text-base transition-[color,box-shadow,border-color] outline-none placeholder:text-[#A3A3A3] dark:placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-50 aria-invalid:border-error aria-invalid:ring-[3px] aria-invalid:ring-error/15 md:text-sm"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        fieldClassName,
        "h-11 py-1 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Input }
