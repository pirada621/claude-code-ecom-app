"use client";

import { useId, useState } from "react";
import { CheckIcon, SpinnerIcon, WarningCircleIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Status = "idle" | "submitting" | "success" | "error";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function NewsletterForm() {
  const inputId = useId();
  const messageId = useId();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = email.trim();
    if (!value) {
      setStatus("error");
      setMessage("กรุณากรอกอีเมลก่อนสมัคร");
      return;
    }
    if (!emailPattern.test(value)) {
      setStatus("error");
      setMessage("รูปแบบอีเมลไม่ถูกต้อง ลองตรวจดูอีกครั้ง");
      return;
    }

    setStatus("submitting");
    setMessage("");

    // ยังไม่มี API จริง — จำลองการตอบกลับจากเซิร์ฟเวอร์ไว้ก่อน
    await new Promise((resolve) => setTimeout(resolve, 700));

    setStatus("success");
    setMessage(`ส่งลิงก์ยืนยันไปที่ ${value} แล้ว เปิดอีเมลเพื่อยืนยันการสมัคร`);
    setEmail("");
  }

  const isInvalid = status === "error";

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full max-w-md">
      <label htmlFor={inputId} className="sr-only">
        อีเมลของคุณ
      </label>
      <div className="flex items-center gap-2">
        <Input
          id={inputId}
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status !== "idle") {
              setStatus("idle");
              setMessage("");
            }
          }}
          aria-invalid={isInvalid || undefined}
          aria-describedby={message ? messageId : undefined}
          disabled={status === "submitting"}
        />
        <Button type="submit" className="shrink-0" disabled={status === "submitting"}>
          {status === "submitting" ? (
            <>
              <SpinnerIcon className="animate-spin" data-icon="inline-start" />
              กำลังส่ง
            </>
          ) : (
            "สมัครรับข่าวสาร"
          )}
        </Button>
      </div>

      {/* Always mounted so screen readers announce text that lands in it */}
      <div role="status" aria-live="polite">
        {message && (
          <p
            id={messageId}
            className={
              isInvalid
                ? "mt-2.5 flex items-start gap-1.5 text-sm text-error"
                : "mt-2.5 flex items-start gap-1.5 text-sm text-success"
            }
          >
            {isInvalid ? (
              <WarningCircleIcon className="mt-0.5 size-4 shrink-0" />
            ) : (
              <CheckIcon className="mt-0.5 size-4 shrink-0" />
            )}
            {message}
          </p>
        )}
      </div>
    </form>
  );
}
