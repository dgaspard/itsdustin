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

        <ul className="flex flex-col gap-3 max-w-[800px] mx-auto w-full list-none p-0 m-0">
          {DATA.talks.map((talk, id) => (
            <BlurFade key={talk.href} delay={BLUR_FADE_DELAY * 12 + id * 0.05}>
              <li>
                <a
                  href={talk.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-x-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <span className="mt-[7px] size-1.5 rounded-full bg-foreground/70 shrink-0" aria-hidden />
                  <span className="tracking-tight text-lg font-medium text-pretty">
                    <span className="group-hover:text-foreground transition-colors">
                      {talk.title}
                      <ArrowUpRight
                        className="ml-1 inline-block size-3.5 text-muted-foreground opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
                        aria-hidden
                      />
                    </span>
                  </span>
                </a>
              </li>
            </BlurFade>
          ))}
        </ul>
      </div>
    </section>
  );
}
