import { z } from "zod";

import type { ContactFormField, ContactInput } from "@/lib/contact/types";

// Fields are trimmed once, uniformly, by the caller below — this schema only
// validates already-trimmed values.
export const contactFormSchema = z.object({
  name: z.string().min(2, "กรุณากรอกชื่อ 2-100 ตัวอักษร").max(100, "กรุณากรอกชื่อ 2-100 ตัวอักษร"),
  email: z.email("รูปแบบอีเมลไม่ถูกต้อง"),
  subject: z
    .string()
    .min(3, "กรุณากรอกหัวข้อ 3-150 ตัวอักษร")
    .max(150, "กรุณากรอกหัวข้อ 3-150 ตัวอักษร"),
  message: z
    .string()
    .min(10, "กรุณากรอกข้อความ 10-2000 ตัวอักษร")
    .max(2000, "กรุณากรอกข้อความ 10-2000 ตัวอักษร"),
});

export type ParseContactFormResult =
  | { success: true; data: ContactInput }
  | { success: false; fieldErrors: Partial<Record<ContactFormField, string[]>> };

/** Never throws — malformed input just comes back as field errors. */
export function parseContactForm(input: ContactInput): ParseContactFormResult {
  const trimmed: ContactInput = {
    name: input.name.trim(),
    email: input.email.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
  };

  const result = contactFormSchema.safeParse(trimmed);
  if (!result.success) {
    return { success: false, fieldErrors: z.flattenError(result.error).fieldErrors };
  }
  return { success: true, data: result.data };
}
