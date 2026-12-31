import React, { useEffect, useState } from "react";
import BlurFade from "@/components/magicui/blur-fade";
import BlurFadeText from "@/components/magicui/blur-fade-text";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DATA } from "@/data/resume";
import Markdown from "react-markdown";
import BlogSection, {
  type BlogPostPreview,
} from "@/components/section/blog-section";
import AiSecuritySection from "@/components/section/ai-security-section";
import ContactSection from "@/components/section/contact-section";
import HackathonsSection from "@/components/section/hackathons-section";
import PhotosSection from "@/components/section/photos-section";
import ProjectsSection from "@/components/section/projects-section";
import TalksSection from "@/components/section/talks-section";
import WorkSection from "@/components/section/work-section";
import {
  applyLiveCopy,
  isLivePreviewFrame,
  type LivePreviewPayload,
} from "@/lib/live-copy";
import { ArrowUpRight } from "lucide-react";

const BLUR_FADE_DELAY = 0.04;

interface HomePageProps {
  blogPosts?: BlogPostPreview[];
}

export default function HomePage({ blogPosts = [] }: HomePageProps) {
  const [posts, setPosts] = useState(blogPosts);
  const [, setRevision] = useState(0);

  useEffect(() => {
    setPosts(blogPosts);
  }, [blogPosts]);

  useEffect(() => {
    if (!isLivePreviewFrame()) return;

    const onMessage = (
      event: MessageEvent<LivePreviewPayload & { type?: string }>,
    ) => {
      if (event.data?.type !== "starfolio-live-copy" || !event.data.copy) return;
      applyLiveCopy(event.data.copy);
      if (event.data.blogPosts) setPosts(event.data.blogPosts);
      setRevision((value) => value + 1);
    };

    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "starfolio-preview-ready" }, "*");
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const sectionComponents: Record<string, React.ReactNode> = {
    about: (
      <section id="about">
        <div className="flex min-h-0 flex-col gap-y-4">
          <BlurFade delay={BLUR_FADE_DELAY * 3}>
            <h2 className="text-xl font-bold">{DATA.sections.about.heading}</h2>
          </BlurFade>
          <BlurFade delay={BLUR_FADE_DELAY * 4}>
            <div className="prose max-w-full text-pretty font-sans leading-relaxed text-muted-foreground dark:prose-invert">
              <Markdown>{DATA.summary}</Markdown>
            </div>
          </BlurFade>
        </div>
      </section>
    ),
    skills: (
      <section id="skills">
        <div className="flex min-h-0 flex-col gap-y-4">
          <BlurFade delay={BLUR_FADE_DELAY * 5}>
            <h2 className="text-xl font-bold">{DATA.sections.skills.heading}</h2>
          </BlurFade>
          <div className="flex flex-wrap gap-2">
            {DATA.skills.map((skill, id) => (
              <BlurFade key={skill.name} delay={BLUR_FADE_DELAY * 6 + id * 0.05}>
                <div className="border bg-background border-border ring-2 ring-border/20 rounded-xl h-8 w-fit px-4 flex items-center gap-2">
                  {skill.icon && <skill.icon className="size-4 rounded overflow-hidden object-contain" />}
                  <span className="text-foreground text-sm font-medium">{skill.name}</span>
                </div>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>
    ),
    aiSecurity: (
      <BlurFade delay={BLUR_FADE_DELAY * 6}>
        <AiSecuritySection posts={posts} />
      </BlurFade>
    ),
    blog: (
      <BlurFade delay={BLUR_FADE_DELAY * 8}>
        <BlogSection posts={posts} />
      </BlurFade>
    ),
    projects: (
      <BlurFade delay={BLUR_FADE_DELAY * 10}>
        <ProjectsSection />
      </BlurFade>
    ),
    talks: (
      <BlurFade delay={BLUR_FADE_DELAY * 11}>
        <TalksSection />
      </BlurFade>
    ),
    education: (
      <section id="education">
        <div className="flex min-h-0 flex-col gap-y-6">
          <BlurFade delay={BLUR_FADE_DELAY * 12}>
            <h2 className="text-xl font-bold">{DATA.sections.education.heading}</h2>
          </BlurFade>
          <div className="flex flex-col gap-8">
            {DATA.education.map((education, index) => (
              <BlurFade key={education.school} delay={BLUR_FADE_DELAY * 13 + index * 0.05}>
                <a
                  href={education.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-x-3 justify-between group"
                >
                  <div className="flex items-center gap-x-3 flex-1 min-w-0">
                    {education.logoUrl ? (
                      <img
                        src={education.logoUrl}
                        alt={education.school}
                        className="size-8 md:size-10 p-1 border rounded-full shadow ring-2 ring-border overflow-hidden object-contain flex-none"
                      />
                    ) : (
                      <div className="size-8 md:size-10 p-1 border rounded-full shadow ring-2 ring-border bg-muted flex-none" />
                    )}
                    <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                      <div className="font-semibold leading-none flex items-center gap-2">
                        {education.school}
                        <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" aria-hidden />
                      </div>
                      <div className="font-sans text-sm text-muted-foreground">{education.degree}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs tabular-nums text-muted-foreground text-right flex-none">
                    <span>{education.start} - {education.end}</span>
                  </div>
                </a>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>
    ),
    hackathons: (
      <section id="hackathons">
        <BlurFade delay={BLUR_FADE_DELAY * 14}>
          <HackathonsSection />
        </BlurFade>
      </section>
    ),
    photos: <PhotosSection />,
    work: (
      <section id="work">
        <div className="flex min-h-0 flex-col gap-y-6">
          <BlurFade delay={BLUR_FADE_DELAY * 15}>
            <h2 className="text-xl font-bold">{DATA.sections.work.heading}</h2>
          </BlurFade>
          <BlurFade delay={BLUR_FADE_DELAY * 16}>
            <WorkSection />
          </BlurFade>
        </div>
      </section>
    ),
    contact: (
      <section id="contact">
        <BlurFade delay={BLUR_FADE_DELAY * 17}>
          <ContactSection />
        </BlurFade>
      </section>
    ),
  };

  const orderedSections = Object.entries(DATA.sections)
    .filter(([, s]) => s.enabled)
    .sort(([, a], [, b]) => a.order - b.order)
    .map(([key]) => key);

  return (
    <main className="min-h-dvh flex flex-col gap-14 relative">
      <section id="hero">
        <div className="mx-auto w-full max-w-2xl space-y-8">
          <div className="gap-2 gap-y-6 flex flex-col md:flex-row justify-between">
            <div className="gap-2 flex flex-col order-2 md:order-1">
              <BlurFadeText
                delay={BLUR_FADE_DELAY}
                className="text-3xl font-semibold tracking-tighter sm:text-4xl lg:text-5xl"
                yOffset={8}
                text={DATA.name}
              />
              <BlurFadeText
                className="text-muted-foreground max-w-[600px] md:text-lg lg:text-xl whitespace-pre-line"
                delay={BLUR_FADE_DELAY}
                text={DATA.description}
              />
            </div>
            <BlurFade delay={BLUR_FADE_DELAY} className="order-1 md:order-2">
              <Avatar className="size-24 md:size-32 border rounded-full shadow-lg ring-4 ring-muted">
                <AvatarImage alt={DATA.name} src={DATA.avatarUrl} />
                <AvatarFallback>{DATA.initials}</AvatarFallback>
              </Avatar>
            </BlurFade>
          </div>
        </div>
      </section>
      {orderedSections.map((key) => (
        <React.Fragment key={key}>
          {sectionComponents[key]}
        </React.Fragment>
      ))}
    </main>
  );
}
