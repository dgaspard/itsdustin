import type { ReactNode } from "react";
import { FlickeringGrid } from "@/components/magicui/flickering-grid";
import { DATA } from "@/data/resume";

function ContactBlurb() {
  const contactLinks = [
    { label: DATA.contact.email, href: DATA.contact.social.email.url },
    { label: "LinkedIn", href: DATA.contact.social.LinkedIn.url },
    { label: "X", href: DATA.contact.social.X.url },
  ];
  const text = DATA.sections.contact.text;
  const parts: ReactNode[] = [];
  let remaining: string = text;

  contactLinks.forEach((link, index) => {
    const at = remaining.indexOf(link.label);
    if (at === -1) return;
    if (at > 0) parts.push(remaining.slice(0, at));
    parts.push(
      <a
        key={`${link.label}-${index}`}
        href={link.href}
        target={link.href.startsWith("mailto:") ? undefined : "_blank"}
        rel={link.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
        className="underline underline-offset-4 hover:text-foreground transition-colors"
      >
        {link.label}
      </a>,
    );
    remaining = remaining.slice(at + link.label.length);
  });

  if (remaining) parts.push(remaining);
  return <>{parts.length > 0 ? parts : text}</>;
}

export default function ContactSection() {
  return (
    <div className="border rounded-xl p-10 relative">
      <div className="absolute -top-4 border bg-primary z-10 rounded-xl px-4 py-1 left-1/2 -translate-x-1/2">
        <span className="text-background text-sm font-medium">{DATA.sections.contact.label}</span>
      </div>
      <div className="absolute inset-0 top-0 left-0 right-0 h-1/2 rounded-xl overflow-hidden">
        <FlickeringGrid
          className="h-full w-full"
          squareSize={2}
          gridGap={2}
          style={{
            maskImage: "linear-gradient(to bottom, black, transparent)",
            WebkitMaskImage: "linear-gradient(to bottom, black, transparent)",
          }}
        />
      </div>
      <div className="relative flex flex-col items-center gap-4 text-center">
        <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
          {DATA.sections.contact.heading}
        </h2>
        <p className="mx-auto max-w-lg text-muted-foreground text-balance">
          <ContactBlurb />
        </p>
      </div>
    </div>
  );
}
