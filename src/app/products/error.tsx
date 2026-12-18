"use client";

import { Button } from "@/components/ui/button";

export default function ProductsError({
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <section className="container-page flex flex-col items-center gap-4 py-24 text-center">
      <p className="text-body text-muted-foreground">
        ระบบไม่สามารถโหลดสินค้าได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง
      </p>
      {/* `reset` only re-renders; a failed server query needs the data fetched again. */}
      <Button variant="outline" size="sm" onClick={() => unstable_retry()}>
        ลองใหม่
      </Button>
    </section>
  );
}
