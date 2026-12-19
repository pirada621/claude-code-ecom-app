"use client";

import { useActionState, useEffect, useRef } from "react";
import { CheckCircleIcon, WarningCircleIcon } from "@phosphor-icons/react";

import { submitContactForm } from "@/app/contact/actions";
import { Button } from "@/components/ui/button";
import { fieldClassName } from "@/components/ui/input";
import { SUPPORT_EMAIL } from "@/lib/contact/constants";
import type { ContactFormField, ContactFormState } from "@/lib/contact/types";
import { cn } from "@/lib/utils";

const INITIAL_STATE: ContactFormState = { status: "idle", message: "" };

// Plain elements, not the shadcn/Base UI `Input` — that component treats
// `defaultValue` as an uncontrolled FieldControl it owns, and warns (Base UI:
// "changing the default value state of an uncontrolled FieldControl") when a
// later render passes a different `defaultValue`, which happens here every
// time a re-submission fails validation with new text. A plain input has no
// such tracking; `fieldClassName` keeps it visually identical to `Input`.
const TEXT_FIELDS: Array<{
  field: ContactFormField;
  label: string;
  type: string;
  maxLength?: number;
  autoComplete?: string;
}> = [
  { field: "name", label: "ชื่อ", type: "text", maxLength: 100, autoComplete: "name" },
  { field: "email", label: "อีเมล", type: "email", autoComplete: "email" },
  { field: "subject", label: "หัวข้อ", type: "text", maxLength: 150 },
];

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContactForm, INITIAL_STATE);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
    }
  }, [state.status]);

  // Field-level errors get their own message under the input (FR-07); the
  // banner is reserved for a failure that isn't tied to a single field.
  const showBanner = state.status === "success" || (state.status === "error" && !state.fieldErrors);

  return (
    <div className="rounded-lg border border-border bg-card p-6 shadow-subtle sm:p-8">
      <h2 className="font-heading text-xl font-medium text-foreground">ส่งข้อความถึงเรา</h2>

      {/* The live region stays mounted while empty: screen readers often skip
          a region that appears in the DOM with its text already inside. */}
      <div role="status" aria-live="polite">
        {showBanner && (
          <div
            className={cn(
              "mt-4 flex items-start gap-2 rounded-md border px-4 py-3 text-sm",
              state.status === "success"
                ? "border-success/20 bg-success/10 text-success"
                : "border-error/20 bg-error/10 text-error"
            )}
          >
            {state.status === "success" ? (
              <CheckCircleIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
            ) : (
              <WarningCircleIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
            )}
            <p>
              {state.message}
              {state.status === "error" && (
                <>
                  {" "}
                  ติดต่อเราโดยตรงที่{" "}
                  <a href={`mailto:${SUPPORT_EMAIL}`} className="font-medium underline underline-offset-2">
                    {SUPPORT_EMAIL}
                  </a>
                </>
              )}
            </p>
          </div>
        )}
      </div>

      <form ref={formRef} action={formAction} noValidate className="mt-6 flex flex-col gap-5">
        {TEXT_FIELDS.map(({ field, label, type, maxLength, autoComplete }) => {
          const id = `contact-${field}`;
          const errorId = `${id}-error`;
          const error = state.fieldErrors?.[field];

          return (
            <div key={field}>
              <label htmlFor={id} className="text-sm font-medium text-foreground">
                {label}
              </label>
              <input
                id={id}
                name={field}
                type={type}
                required
                maxLength={maxLength}
                autoComplete={autoComplete}
                defaultValue={state.values?.[field]}
                aria-invalid={Boolean(error) || undefined}
                aria-describedby={error ? errorId : undefined}
                className={cn(fieldClassName, "mt-1.5 h-11 py-1")}
              />
              {error && (
                <p id={errorId} role="alert" className="mt-1.5 text-sm text-error">
                  {error[0]}
                </p>
              )}
            </div>
          );
        })}

        <div>
          <label htmlFor="contact-message" className="text-sm font-medium text-foreground">
            ข้อความ
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={6}
            required
            maxLength={2000}
            defaultValue={state.values?.message}
            aria-invalid={Boolean(state.fieldErrors?.message) || undefined}
            aria-describedby={state.fieldErrors?.message ? "contact-message-error" : undefined}
            className={cn(fieldClassName, "mt-1.5 py-2.5")}
          />
          {state.fieldErrors?.message && (
            <p id="contact-message-error" role="alert" className="mt-1.5 text-sm text-error">
              {state.fieldErrors.message[0]}
            </p>
          )}
        </div>

        {/* Honeypot — hidden off-screen (not sr-only, which screen readers
            would announce) and skipped in tab order. Bots that fill every
            field trip this; real users never see or reach it. */}
        <div aria-hidden="true" className="absolute left-[-9999px] top-auto size-px overflow-hidden">
          <label htmlFor="contact-company">Company</label>
          <input id="contact-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <Button type="submit" disabled={pending} className="self-start">
          {pending ? "กำลังส่ง..." : "ส่งข้อความ"}
        </Button>
      </form>
    </div>
  );
}
