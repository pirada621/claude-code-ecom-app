// @vitest-environment node
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { sendContactEmail } from "@/lib/contact/send-contact-email";

import { validContactInput as input } from "../helpers/contact";

const { send } = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

beforeEach(() => {
  vi.stubEnv("RESEND_API_KEY", "re_test_key");
  vi.stubEnv("CONTACT_FROM_EMAIL", "Shop <noreply@shop.example.com>");
  vi.stubEnv("CONTACT_TO_EMAIL", "admin@shop.example.com");
  send.mockReset().mockResolvedValue({ data: { id: "email-id" }, error: null });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test("ส่งฉบับเดียว: from/to มาจาก env, replyTo เป็นอีเมลผู้กรอก, ใช้ text อย่างเดียว", async () => {
  await expect(sendContactEmail(input)).resolves.toBeUndefined();

  expect(send).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledWith({
    from: "Shop <noreply@shop.example.com>",
    to: ["admin@shop.example.com"],
    replyTo: "somchai@example.com",
    subject: "[CodingThailand Contact] สอบถามการจัดส่ง",
    text: [
      "ข้อความใหม่จากหน้า Contact Us",
      "",
      "ชื่อ:     สมชาย ใจดี",
      "อีเมล:    somchai@example.com",
      "หัวข้อ:   สอบถามการจัดส่ง",
      "",
      "ข้อความ:",
      "อยากทราบระยะเวลาจัดส่งครับ",
    ].join("\n"),
  });
});

test.each(["RESEND_API_KEY", "CONTACT_FROM_EMAIL", "CONTACT_TO_EMAIL"])(
  "ไม่ได้ตั้ง %s → throw โดยไม่เรียก Resend และไม่บอกว่าตัวไหนหาย",
  async (name) => {
    vi.stubEnv(name, "");

    await expect(sendContactEmail(input)).rejects.toThrow(
      new Error("Missing Resend environment variables")
    );
    expect(send).not.toHaveBeenCalled();
  }
);

test("Resend คืน error → throw พร้อม cause", async () => {
  const apiError = { name: "validation_error", message: "domain is not verified" };
  send.mockResolvedValue({ data: null, error: apiError });

  await expect(sendContactEmail(input)).rejects.toMatchObject({
    message: "Failed to send contact email",
    cause: apiError,
  });
});

test("network error → throw พร้อม cause", async () => {
  const networkError = new Error("ETIMEDOUT");
  send.mockRejectedValue(networkError);

  await expect(sendContactEmail(input)).rejects.toMatchObject({
    message: "Failed to send contact email",
    cause: networkError,
  });
});
