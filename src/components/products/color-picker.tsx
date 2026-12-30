"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { useId, useState } from "react";

import type { ProductColor } from "@/lib/products/types";

/** Round swatches for choosing a product color; the first color starts selected. */
export function ColorPicker({ colors }: { colors: ProductColor[] }) {
  const labelId = useId();
  const [selected, setSelected] = useState(colors[0]?.name ?? "");

  return (
    <div className="mt-6">
      <p id={labelId} className="text-sm text-muted-foreground">
        สี: <span className="font-medium text-foreground">{selected}</span>
      </p>
      <RadioGroup
        aria-labelledby={labelId}
        value={selected}
        onValueChange={(value) => setSelected(value as string)}
        className="mt-3 flex flex-wrap gap-3"
      >
        {colors.map((color) => (
          <Radio.Root
            key={color.name}
            value={color.name}
            aria-label={color.name}
            title={color.name}
            style={{ backgroundColor: color.hex }}
            className="size-9 cursor-pointer rounded-full border border-foreground/20 outline-offset-3 focus-visible:outline-3 focus-visible:outline-primary/50 data-checked:ring-2 data-checked:ring-primary data-checked:ring-offset-2 data-checked:ring-offset-background"
          />
        ))}
      </RadioGroup>
    </div>
  );
}
