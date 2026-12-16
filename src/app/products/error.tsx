"use client";

import { Button } from "@/components/ui/button";

export default function ProductsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="container-page flex flex-col items-center gap-4 py-24 text-center">
      <p className="text-body text-muted-foreground">
        ระบบไม่สามารถโหลดสินค้าได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง
      </p>
      <Button variant="outline" size="sm" onClick={reset}>
        ลองใหม่
      </Button>
    </section>
  );
}
