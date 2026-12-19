import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";

import { submitContactForm } from "@/app/contact/actions";
import { ContactForm } from "@/components/contact/contact-form";

import { validContactInput } from "../../helpers/contact";

vi.mock("@/app/contact/actions", () => ({ submitContactForm: vi.fn() }));

const typed = { ...validContactInput, email: "ผิด" };
const labels = { name: "ชื่อ", email: "อีเมล", subject: "หัวข้อ", message: "ข้อความ" } as const;
const fields = Object.keys(labels) as Array<keyof typeof labels>;

const field = (name: keyof typeof labels) =>
  screen.getByRole<HTMLInputElement>("textbox", { name: labels[name] });
const values = () => Object.fromEntries(fields.map((name) => [name, field(name).value]));
const submit = () => fireEvent.click(screen.getByRole("button", { name: "ส่งข้อความ" }));

function fill() {
  for (const name of fields) {
    fireEvent.change(field(name), { target: { value: typed[name] } });
  }
}

const failed = { status: "error", message: "ส่งข้อความไม่สำเร็จ", values: typed } as const;

beforeEach(() => {
  vi.mocked(submitContactForm).mockReset();
});

test("live region อยู่ในหน้าตั้งแต่ก่อนส่ง screen reader จึงประกาศผลได้", async () => {
  vi.mocked(submitContactForm).mockResolvedValue({ status: "success", message: "ส่งแล้ว" });
  render(<ContactForm />);

  const region = screen.getByRole("status");
  expect(region.textContent).toBe("");
  expect(region.getAttribute("aria-live")).toBe("polite");

  fill();
  submit();

  await waitFor(() => expect(region.textContent).toContain("ส่งแล้ว"));
});

test("field error ผูกกับช่องที่ผิด และค่าที่กรอกไม่หาย", async () => {
  vi.mocked(submitContactForm).mockResolvedValue({
    ...failed,
    fieldErrors: { email: ["รูปแบบอีเมลไม่ถูกต้อง"] },
  });
  render(<ContactForm />);

  fill();
  submit();

  const alert = await screen.findByRole("alert");
  expect(alert.textContent).toBe("รูปแบบอีเมลไม่ถูกต้อง");
  expect(field("email").getAttribute("aria-invalid")).toBe("true");
  expect(field("email").getAttribute("aria-describedby")).toBe(alert.id);
  expect(values()).toEqual(typed);
});

test("ส่งพลาดแล้วคงค่าไว้ พอส่งสำเร็จฟอร์มถูกล้าง", async () => {
  vi.mocked(submitContactForm)
    .mockResolvedValueOnce(failed)
    .mockResolvedValueOnce({ status: "success", message: "ส่งแล้ว" });
  render(<ContactForm />);

  fill();
  submit();
  await screen.findByText("ส่งข้อความไม่สำเร็จ", { exact: false });
  expect(values()).toEqual(typed);

  submit();
  await screen.findByText("ส่งแล้ว");
  expect(values()).toEqual({ name: "", email: "", subject: "", message: "" });
});

test("ระหว่างส่ง ปุ่ม disabled และเปลี่ยนข้อความ", async () => {
  vi.mocked(submitContactForm).mockReturnValue(new Promise(() => {}));
  render(<ContactForm />);

  submit();

  const button = await screen.findByRole<HTMLButtonElement>("button", { name: "กำลังส่ง..." });
  expect(button.disabled).toBe(true);
});
