import { Resend } from "resend";

import type { ContactInput } from "@/lib/contact/types";

function buildPlainTextBody(input: ContactInput): string {
  return `ข้อความใหม่จากหน้า Contact Us

ชื่อ:     ${input.name}
อีเมล:    ${input.email}
หัวข้อ:   ${input.subject}

ข้อความ:
${input.message}`;
}

export async function sendContactEmail(input: ContactInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;

  if (!apiKey || !from || !to) {
    throw new Error("Missing Resend environment variables");
  }

  const resend = new Resend(apiKey);

  // Only the network call itself can throw (e.g. a timeout); a rejected
  // send comes back as a `{ error }` value instead, so the two failure
  // modes need separate checks rather than one shared try/catch.
  let result: Awaited<ReturnType<typeof resend.emails.send>>;
  try {
    result = await resend.emails.send({
      from,
      to: [to],
      replyTo: input.email,
      subject: `[CodingThailand Contact] ${input.subject}`,
      text: buildPlainTextBody(input),
    });
  } catch (cause) {
    throw new Error("Failed to send contact email", { cause });
  }

  if (result.error) {
    throw new Error("Failed to send contact email", { cause: result.error });
  }
}
