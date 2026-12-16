import type { Metadata } from "next";

import { ContactForm } from "@/components/contact/contact-form";
import { ContactInfo } from "@/components/contact/contact-info";

export const metadata: Metadata = {
  title: "ติดต่อเรา",
};

export default function ContactPage() {
  return (
    <section className="container-page py-10 lg:py-14">
      <h1 className="text-headline text-foreground">ติดต่อเรา</h1>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2">
        <ContactInfo />
        <ContactForm />
      </div>
    </section>
  );
}
