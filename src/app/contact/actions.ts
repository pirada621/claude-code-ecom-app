"use server";

import { parseContactForm } from "@/lib/contact/schema";
import { sendContactEmail } from "@/lib/contact/send-contact-email";
import type { ContactFormField, ContactFormState, ContactInput } from "@/lib/contact/types";

const GENERIC_ERROR_MESSAGE =
  "ส่งข้อความไม่สำเร็จ กรุณาลองใหม่อีกครั้ง หรือติดต่อเราทางอีเมลโดยตรง";

const SUCCESS_MESSAGE = "ส่งข้อความเรียบร้อยแล้ว เราจะติดต่อกลับภายใน 1-2 วันทำการ";

function readField(formData: FormData, field: ContactFormField): string {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}

export async function submitContactForm(
  prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const values: ContactInput = {
    name: readField(formData, "name"),
    email: readField(formData, "email"),
    subject: readField(formData, "subject"),
    message: readField(formData, "message"),
  };

  // Honeypot: a bot that fills every field gets a fake success so it never
  // learns it tripped a trap and adapts. Real submissions never touch this.
  const honeypot = formData.get("company");
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    console.warn("Contact form honeypot triggered");
    return { status: "success", message: SUCCESS_MESSAGE };
  }

  const parsed = parseContactForm(values);
  if (!parsed.success) {
    return {
      status: "error",
      message: "กรุณาตรวจสอบข้อมูลที่กรอก",
      fieldErrors: parsed.fieldErrors,
      values,
    };
  }

  try {
    await sendContactEmail(parsed.data);
  } catch (error) {
    console.error(
      "Failed to send contact email:",
      error instanceof Error ? (error.cause ?? error.message) : error
    );
    return { status: "error", message: GENERIC_ERROR_MESSAGE, values };
  }

  return { status: "success", message: SUCCESS_MESSAGE };
}
