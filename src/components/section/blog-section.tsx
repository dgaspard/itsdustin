import { useEffect, useMemo, useState } from "react";
import BlurFade from "@/components/magicui/blur-fade";
import { DATA } from "@/data/resume";
import { BLOG_PAGE_SIZE, type BlogPostPreview } from "@/lib/blog";
import { ArrowUpRight, ChevronRight } from "lucide-react";

const BLUR_FADE_DELAY = 0.04;

export type { BlogPostPreview };

interface BlogSectionProps {
  posts: BlogPostPreview[];
}

export default function BlogSection({ posts }: BlogSectionProps) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(posts.length / BLOG_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagePosts = useMemo(() => {
    const start = (currentPage - 1) * BLOG_PAGE_SIZE;
    return posts.slice(start, start + BLOG_PAGE_SIZE);
  }, [posts, currentPage]);

  useEffect(() => {
    setPage((current) => Math.min(current, totalPages));
  }, [totalPages]);

  const goToPage = (nextPage: number) => {
    setPage(nextPage);
    document.getElementById("blog")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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
          {pagePosts.map((post, id) => (
            <BlurFade key={post.id} delay={BLUR_FADE_DELAY * 12 + id * 0.05}>
              <a
                className="flex items-start gap-x-3 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                href={`/blog/${post.id}`}
              >
                <span className="text-xs font-mono tabular-nums font-medium mt-[5px] text-muted-foreground">
                  {String(post.number).padStart(2, "0")}.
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

        {totalPages > 1 ? (
          <div className="flex gap-3 flex-row items-center justify-between max-w-[800px] mx-auto w-full">
            <div className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex gap-2 sm:justify-end">
              {currentPage > 1 ? (
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  className="h-8 w-fit px-2 flex items-center justify-center text-sm border border-border rounded-lg hover:bg-accent/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Previous
                </button>
              ) : (
                <span className="h-8 w-fit px-2 flex items-center justify-center text-sm border border-border rounded-lg opacity-50 cursor-not-allowed">
                  Previous
                </span>
              )}
              {currentPage < totalPages ? (
                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  className="h-8 w-fit px-2 flex items-center justify-center text-sm border border-border rounded-lg hover:bg-accent/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Next
                </button>
              ) : (
                <span className="h-8 w-fit px-2 flex items-center justify-center text-sm border border-border rounded-lg opacity-50 cursor-not-allowed">
                  Next
                </span>
              )}
            </div>
          </div>
        ) : null}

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
