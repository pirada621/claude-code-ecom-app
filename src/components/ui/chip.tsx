import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const filterChipVariants = cva(
  "inline-flex h-[34px] w-fit shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-[1.5px] border-input bg-transparent px-3.5 text-sm font-medium text-foreground transition-colors outline-none select-none focus-visible:ring-3 focus-visible:ring-primary/50 disabled:pointer-events-none disabled:opacity-40 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground",
  {
    variants: {
      selected: {
        true: "border-primary bg-primary text-primary-foreground hover:bg-primary",
        false: "hover:bg-muted",
      },
    },
    defaultVariants: {
      selected: false,
    },
  }
)

function FilterChip({
  className,
  selected = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof filterChipVariants> & { selected?: boolean }) {
  return (
    <button
      type="button"
      data-slot="filter-chip"
      aria-pressed={selected}
      className={cn(filterChipVariants({ selected }), className)}
      {...props}
    />
  )
}

const statusChipVariants = cva(
  "inline-flex h-[26px] w-fit shrink-0 items-center justify-center rounded-full px-3 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      status: {
        success: "bg-[#DCFCE7] text-[#166534] dark:bg-success/15 dark:text-success",
        warning: "bg-[#FEF9C3] text-[#854D0E] dark:bg-warning/15 dark:text-warning",
        error: "bg-[#FEE2E2] text-[#991B1B] dark:bg-error/15 dark:text-error",
      },
    },
    defaultVariants: {
      status: "success",
    },
  }
)

function StatusChip({
  className,
  status = "success",
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof statusChipVariants>) {
  return (
    <span
      data-slot="status-chip"
      className={cn(statusChipVariants({ status }), className)}
      {...props}
    />
  )
}

export { FilterChip, StatusChip, filterChipVariants, statusChipVariants }
