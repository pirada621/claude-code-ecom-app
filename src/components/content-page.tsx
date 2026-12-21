import Link from "next/link";

export type ContentSection = {
  heading: string;
  paragraphs?: string[];
  items?: string[];
};

/** Plain long-form page (help articles, policies): title, intro and numbered sections. */
export function ContentPage({
  eyebrow,
  title,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  sections: ContentSection[];
}) {
  return (
    <article className="container-page py-10 lg:py-14">
      <div className="max-w-3xl">
        <p className="text-overline text-muted-foreground">{eyebrow}</p>
        <h1 className="text-headline mt-2 text-foreground">{title}</h1>
        <p className="mt-5 max-w-[60ch] text-body text-muted-foreground">{intro}</p>

        <div className="mt-12 flex flex-col gap-10">
          {sections.map((section, index) => (
            <section key={section.heading}>
              <h2 className="font-heading text-xl font-medium tracking-tight text-foreground">
                <span data-numeric className="mr-2 font-mono text-sm text-muted-foreground">
                  {index + 1}.
                </span>
                {section.heading}
              </h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-3 max-w-[64ch] text-body text-muted-foreground">
                  {paragraph}
                </p>
              ))}
              {section.items && (
                <ul className="mt-3 flex max-w-[64ch] list-disc flex-col gap-2 pl-5 text-body text-muted-foreground">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <p className="mt-14 border-t border-border pt-6 text-sm text-muted-foreground">
          มีคำถามเพิ่มเติม?{" "}
          <Link
            href="/contact"
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
          >
            ติดต่อเรา
          </Link>
        </p>
      </div>
    </article>
  );
}
