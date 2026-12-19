// @vitest-environment node
import { expect, test } from "vitest";

import { parseContactForm } from "@/lib/contact/schema";
import type { ContactInput } from "@/lib/contact/types";

import { validContactInput as valid } from "../helpers/contact";

function errorFields(input: ContactInput): string[] {
  const result = parseContactForm(input);
  return result.success ? [] : Object.keys(result.fieldErrors).sort();
}

test("ค่าที่ถูกต้องถูก trim ก่อนส่งต่อ", () => {
  const result = parseContactForm({ ...valid, name: "  สมชาย ใจดี  ", email: " somchai@example.com " });
  expect(result).toEqual({ success: true, data: valid });
});

test("มีแต่ช่องว่างทุกช่อง → error ครบทุกช่อง", () => {
  const blank = " ".repeat(20);
  expect(errorFields({ name: blank, email: blank, subject: blank, message: blank })).toEqual([
    "email",
    "message",
    "name",
    "subject",
  ]);
});

test("อีเมลผิดรูปแบบ → error เฉพาะช่อง email พร้อมข้อความตาม spec", () => {
  const result = parseContactForm({ ...valid, email: "somchai@" });
  expect(result).toEqual({
    success: false,
    fieldErrors: { email: ["รูปแบบอีเมลไม่ถูกต้อง"] },
  });
});

test.each([
  ["name", 2, 100],
  ["subject", 3, 150],
  ["message", 10, 2000],
] as const)("%s ต้องยาว %i-%i ตัวอักษร", (field, min, max) => {
  expect(errorFields({ ...valid, [field]: "a".repeat(min - 1) })).toEqual([field]);
  expect(errorFields({ ...valid, [field]: "a".repeat(min) })).toEqual([]);
  expect(errorFields({ ...valid, [field]: "a".repeat(max) })).toEqual([]);
  expect(errorFields({ ...valid, [field]: "a".repeat(max + 1) })).toEqual([field]);
});
