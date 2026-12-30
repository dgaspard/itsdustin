import BlurFade from "@/components/magicui/blur-fade";
import { DATA } from "@/data/resume";
import { ArrowUpRight } from "lucide-react";

const BLUR_FADE_DELAY = 0.04;

export default function TalksSection() {
  return (
    <section id="talks">
      <div className="flex min-h-0 flex-col gap-y-8">
        <div className="flex flex-col gap-y-4 items-center justify-center">
          <div className="flex items-center w-full">
            <div className="flex-1 h-px bg-linear-to-r from-transparent from-5% via-border via-95% to-transparent" />
            <div className="border bg-primary z-10 rounded-xl px-4 py-1">
              <span className="text-background text-sm font-medium">
                {DATA.sections.talks.label}
              </span>
            </div>
            <div className="flex-1 h-px bg-linear-to-l from-transparent from-5% via-border via-95% to-transparent" />
          </div>
          <div className="flex flex-col gap-y-3 items-center justify-center">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">
              {DATA.sections.talks.heading}
            </h2>
            <p className="text-muted-foreground md:text-lg/relaxed lg:text-base/relaxed xl:text-lg/relaxed text-balance text-center">
              {DATA.sections.talks.text}
            </p>
          </div>
        </div>

        <ul className="flex flex-col gap-6 max-w-[800px] mx-auto w-full list-none p-0 m-0">
          {DATA.talks.map((talk, id) => {
            const details = [talk.venue, talk.date, talk.audience].filter(Boolean).join(" · ");
            const links = [
              { href: talk.href as string, label: talk.linkLabel as string, external: true },
              { href: talk.video as string, label: "Video", external: true },
              { href: talk.tutorial as string, label: "Tutorial", external: false },
            ].filter((link) => link.href);
            return (
              <li key={talk.href}>
                <BlurFade delay={BLUR_FADE_DELAY * 12 + id * 0.05} className="flex flex-col gap-y-1.5">
                  <h3 className="tracking-tight text-lg font-medium text-pretty">{talk.title}</h3>
                  {details ? <p className="text-xs text-muted-foreground">{details}</p> : null}
                  {talk.takeaway ? (
                    <p className="text-sm text-muted-foreground text-pretty">{talk.takeaway}</p>
                  ) : null}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {links.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        target={link.external ? "_blank" : undefined}
                        rel={link.external ? "noopener noreferrer" : undefined}
                        aria-label={`${link.label}: ${talk.title}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        {link.label}
                        <ArrowUpRight className="size-3" aria-hidden />
                      </a>
                    ))}
                  </div>
                </BlurFade>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
