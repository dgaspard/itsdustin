import { useEffect, useState, type SyntheticEvent } from "react";

type BlogComment = {
  id: string;
  name: string;
  body: string;
  createdAt: string;
};

type CaptchaChallenge = {
  prompt: string;
  token: string;
};

function formatCommentDate(value: string) {
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function CommentSection({ slug }: { slug: string }) {
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [captcha, setCaptcha] = useState<CaptchaChallenge | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");
  const [answer, setAnswer] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadCaptcha = async () => {
    const response = await fetch("/api/captcha");
    if (!response.ok) throw new Error("Captcha unavailable");
    const data = (await response.json()) as CaptchaChallenge;
    setCaptcha(data);
    setAnswer("");
  };

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [commentsResponse] = await Promise.all([
          fetch(`/api/comments?slug=${encodeURIComponent(slug)}`),
          loadCaptcha(),
        ]);
        if (!commentsResponse.ok) throw new Error("Comments unavailable");
        const data = (await commentsResponse.json()) as {
          comments?: BlogComment[];
        };
        if (!cancelled) setComments(data.comments ?? []);
      } catch {
        if (!cancelled) setStatus("Comments could not be loaded.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const onSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!captcha) return;

    setSubmitting(true);
    setStatus("");
    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          name,
          email,
          body,
          captchaToken: captcha.token,
          captchaAnswer: answer,
          website,
        }),
      });
      const data = (await response.json()) as {
        status?: string;
        error?: string;
      };
      if (!response.ok || data.status !== "pending") {
        setStatus(data.error || "Could not save that comment.");
        await loadCaptcha();
        return;
      }
      setBody("");
      setStatus("Thanks! Your comment will appear after it's approved.");
      await loadCaptcha();
    } catch {
      setStatus("Could not save that comment.");
      await loadCaptcha().catch(() => {});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="comments" className="mt-12 border-t border-border pt-8 pb-28">
      <h2 className="text-xl font-semibold tracking-tight">Comments</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        No account needed. Comments appear after approval. Your email stays private
        so I can reply.
      </p>

      <div className="mt-6 flex flex-col gap-4">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading comments…</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-muted-foreground">No comments yet.</p>
        ) : (
          comments.map((comment) => (
            <article
              key={comment.id}
              className="rounded-xl border border-border bg-card p-4"
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-medium text-foreground">{comment.name}</p>
                <time className="text-xs text-muted-foreground">
                  {formatCommentDate(comment.createdAt)}
                </time>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                {comment.body}
              </p>
            </article>
          ))
        )}
      </div>

      <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Name</span>
          <input
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
            required
            autoComplete="name"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Email</span>
          <input
            type="email"
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            maxLength={120}
            required
            autoComplete="email"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Comment</span>
          <textarea
            className="min-h-28 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            maxLength={2000}
            required
          />
        </label>
        <div hidden aria-hidden="true">
          <label>
            Website
            <input
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
          </label>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <label className="flex flex-1 flex-col gap-1.5">
            <span className="text-sm font-medium">
              {captcha?.prompt ?? "Loading captcha…"}
            </span>
            <input
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              inputMode="numeric"
              required
            />
          </label>
          <button
            type="button"
            onClick={() => loadCaptcha().catch(() => {})}
            className="rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
          >
            New captcha
          </button>
        </div>
        {status ? (
          <p role="status" className="text-sm text-muted-foreground">{status}</p>
        ) : null}
        <button
          type="submit"
          disabled={submitting || !captcha}
          className="w-fit rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {submitting ? "Posting…" : "Post comment"}
        </button>
      </form>
    </section>
  );
}
