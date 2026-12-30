import { useEffect, useState } from "react";

type ModeratedComment = {
  id: string;
  slug: string;
  name: string;
  email: string;
  body: string;
  createdAt: string;
  status: "pending" | "approved";
};

async function call<T>(path: string, method = "GET"): Promise<T> {
  const response = await fetch(`/api/moderation${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    redirect: "manual",
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error ?? "Could not reach the comments service. Try signing in again.");
  }
  return response.json();
}

const button = "rounded-lg border border-border px-3 py-1.5 text-sm font-medium disabled:opacity-50";

export default function CommentModeration({ titles }: { titles: Record<string, string> }) {
  const [comments, setComments] = useState<ModeratedComment[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  useEffect(() => {
    call<{ comments: ModeratedComment[] }>("")
      .then((data) => setComments(data.comments))
      .catch((err: Error) => setError(err.message));
  }, []);

  async function act(id: string, action: "approve" | "delete") {
    if (action === "delete" && !window.confirm("Delete this comment permanently?")) return;
    setBusy(id);
    setError("");
    try {
      if (action === "approve") {
        const { comment } = await call<{ comment: ModeratedComment }>(`/${id}/approve`, "POST");
        setComments((list) => list?.map((c) => (c.id === id ? comment : c)) ?? null);
      } else {
        await call(`/${id}`, "DELETE");
        setComments((list) => list?.filter((c) => c.id !== id) ?? null);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy("");
    }
  }

  const groups = [
    { title: "Awaiting approval", items: comments?.filter((c) => c.status === "pending") ?? [] },
    { title: "Published", items: comments?.filter((c) => c.status === "approved") ?? [] },
  ];

  return (
    <div className="mt-6 flex flex-col gap-8">
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
      {!comments && !error ? <p className="text-sm text-muted-foreground">Loading comments…</p> : null}
      {comments
        ? groups.map((group) => (
            <div key={group.title} className="flex flex-col gap-4">
              <h2 className="text-xl font-semibold tracking-tight">
                {group.title} ({group.items.length})
              </h2>
              {group.items.length === 0 ? <p className="text-sm text-muted-foreground">Nothing here.</p> : null}
              {group.items.map((comment) => (
                <article key={comment.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <p className="text-sm font-medium text-foreground">{comment.name}</p>
                    <time className="text-xs text-muted-foreground">
                      {new Date(comment.createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
                    </time>
                  </div>
                  <a href={`mailto:${encodeURIComponent(comment.email).replace("%40", "@")}`} className="mt-1 inline-block text-sm underline">
                    {comment.email}
                  </a>
                  <p className="mt-2 text-xs text-muted-foreground">
                    <a href={`/blog/${comment.slug}`} className="hover:text-foreground">
                      {titles[comment.slug] ?? comment.slug}
                    </a>
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap wrap-break-word">{comment.body}</p>
                  <div className="mt-4 flex gap-2">
                    {comment.status === "pending" ? (
                      <button type="button" disabled={busy === comment.id} onClick={() => act(comment.id, "approve")} className={`${button} bg-primary text-primary-foreground`}>
                        Approve
                      </button>
                    ) : null}
                    <button type="button" disabled={busy === comment.id} onClick={() => act(comment.id, "delete")} className={button}>
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ))
        : null}
    </div>
  );
}
