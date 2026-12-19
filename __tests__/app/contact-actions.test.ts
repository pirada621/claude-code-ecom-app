// @vitest-environment node
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { submitContactForm } from "@/app/contact/actions";
import { sendContactEmail } from "@/lib/contact/send-contact-email";
import type { ContactFormState } from "@/lib/contact/types";

import { validContactInput as valid } from "../helpers/contact";

vi.mock("@/lib/contact/send-contact-email", () => ({ sendContactEmail: vi.fn() }));

const idle: ContactFormState = { status: "idle", message: "" };

function submit(fields: Record<string, string>) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) formData.set(key, value);
  return submitContactForm(idle, formData);
}

beforeEach(() => {
  vi.mocked(sendContactEmail).mockReset().mockResolvedValue();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("ข้อมูลถูกต้อง → ส่งอีเมลและคืน success โดยไม่ส่งค่าที่กรอกกลับ", async () => {
  const state = await submit({ ...valid, company: "" });

  expect(sendContactEmail).toHaveBeenCalledWith(valid);
  expect(state).toEqual({
    status: "success",
    message: "ส่งข้อความเรียบร้อยแล้ว เราจะติดต่อกลับภายใน 1-2 วันทำการ",
  });
});

test("honeypot มีค่า → success ปลอม ไม่ส่งอีเมล และ log ไว้", async () => {
  const state = await submit({ ...valid, company: "Acme" });

  expect(state.status).toBe("success");
  expect(sendContactEmail).not.toHaveBeenCalled();
  expect(console.warn).toHaveBeenCalled();
});

test("validation ไม่ผ่าน → field error และคงค่าที่กรอก ไม่มี company ไม่ส่งไม่ log", async () => {
  const state = await submit({ ...valid, email: "ผิด", company: "" });

  expect(state.status).toBe("error");
  expect(Object.keys(state.fieldErrors ?? {})).toEqual(["email"]);
  expect(state.values).toEqual({ ...valid, email: "ผิด" });
  expect(sendContactEmail).not.toHaveBeenCalled();
  expect(console.error).not.toHaveBeenCalled();
});

test("POST ตรงที่ไม่มี field เลย → field error ไม่ throw", async () => {
  const state = await submit({});

  expect(state.status).toBe("error");
  expect(Object.keys(state.fieldErrors ?? {})).toHaveLength(4);
});

test("ส่งไม่สำเร็จ → ข้อความ generic ไม่มีรายละเอียดระบบ และคงค่าที่กรอก", async () => {
  vi.mocked(sendContactEmail).mockRejectedValue(
    new Error("Failed to send contact email", { cause: { message: "API key is invalid" } })
  );

  const state = await submit(valid);

  expect(state).toEqual({
    status: "error",
    message: "ส่งข้อความไม่สำเร็จ กรุณาลองใหม่อีกครั้ง หรือติดต่อเราทางอีเมลโดยตรง",
    values: valid,
  });
  expect(console.error).toHaveBeenCalled();
});
