import BlurFade from "@/components/magicui/blur-fade";
import { DATA } from "@/data/resume";
import { ArrowUpRight, ChevronRight } from "lucide-react";

const BLUR_FADE_DELAY = 0.04;

export interface BlogPostPreview {
  id: string;
  title: string;
  publishedAt: string;
  summary?: string;
}

interface BlogSectionProps {
  posts: BlogPostPreview[];
}

export default function BlogSection({ posts }: BlogSectionProps) {
  return (
    <section id="blog">
      <div className="flex min-h-0 flex-col gap-y-8">
        <div className="flex flex-col gap-y-4 items-center justify-center">
          <div className="flex items-center w-full">
            <div className="flex-1 h-px bg-linear-to-r from-transparent from-5% via-border via-95% to-transparent" />
            <div className="border bg-primary z-10 rounded-xl px-4 py-1">
              <span className="text-background text-sm font-medium">
                {DATA.sections.blog.label}
              </span>
            </div>
            <div className="flex-1 h-px bg-linear-to-l from-transparent from-5% via-border via-95% to-transparent" />
          </div>
          <div className="flex flex-col gap-y-3 items-center justify-center">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">
              {DATA.sections.blog.heading}
            </h2>
            <p className="text-muted-foreground md:text-lg/relaxed lg:text-base/relaxed xl:text-lg/relaxed text-balance text-center">
              {DATA.sections.blog.text}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-5 max-w-[800px] mx-auto w-full">
          {posts.map((post, id) => (
            <BlurFade key={post.id} delay={BLUR_FADE_DELAY * 12 + id * 0.05}>
              <a
                className="flex items-start gap-x-3 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                href={`/blog/${post.id}`}
              >
                <span className="text-xs font-mono tabular-nums font-medium mt-[5px] text-muted-foreground">
                  {String(posts.length - id).padStart(2, "0")}.
                </span>
                <div className="flex flex-col gap-y-1.5 flex-1 min-w-0">
                  <p className="tracking-tight text-lg font-medium">
                    <span className="group-hover:text-foreground transition-colors">
                      {post.title}
                      <ChevronRight
                        className="ml-1 inline-block size-4 stroke-3 text-muted-foreground opacity-0 -translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
                        aria-hidden
                      />
                    </span>
                  </p>
                  {post.summary ? (
                    <p className="text-sm text-muted-foreground text-pretty line-clamp-2">
                      {post.summary}
                    </p>
                  ) : null}
                  <p className="text-xs text-muted-foreground">{post.publishedAt}</p>
                </div>
              </a>
            </BlurFade>
          ))}
        </div>

        <div className="flex justify-center">
          <a
            href="/blog"
            className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            View all posts
            <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
