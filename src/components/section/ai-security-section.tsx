import { DATA } from "@/data/resume";
import { AI_SECURITY_SERIES, seriesPosts, type BlogPostPreview } from "@/lib/blog";
import { ArrowRight, ShieldCheck } from "lucide-react";

const MAX_POSTS = 3;

export default function AiSecuritySection({ posts }: { posts: BlogPostPreview[] }) {
  const series = seriesPosts(posts, AI_SECURITY_SERIES);
  if (series.length === 0) return null;
  const { label, heading, text } = DATA.sections.aiSecurity;

  return (
    <section id="ai-security" className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <ShieldCheck className="size-4" aria-hidden />
          {label}
        </div>
        <h2 className="text-2xl font-bold tracking-tighter">{heading}</h2>
        <p className="text-muted-foreground text-pretty">{text}</p>
      </div>

      <ol className="flex flex-col gap-3">
        {series.slice(0, MAX_POSTS).map((post, index) => (
          <li key={post.id}>
            <a
              href={`/blog/${post.id}`}
              className="flex items-baseline gap-3 font-medium tracking-tight hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <span className="text-xs font-mono tabular-nums text-muted-foreground">
                {String(post.seriesOrder ?? index + 1).padStart(2, "0")}.
              </span>
              <span>{post.title}</span>
            </a>
          </li>
        ))}
      </ol>

      <a
        href="/ai-security"
        className="inline-flex w-fit items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        View the series
        <ArrowRight className="size-4" aria-hidden />
      </a>
    </section>
  );
}
