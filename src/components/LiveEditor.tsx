import { useEffect, useMemo, useState, type ReactNode } from "react";
import HomePage from "@/components/HomePage";
import NavbarIsland from "@/components/NavbarIsland";
import { FlickeringGrid } from "@/components/magicui/flickering-grid";
import {
  applyLiveCopy,
  extractLiveCopy,
  type LiveBlogPost,
  type LiveCopy,
} from "@/lib/live-copy";

type LiveEditorProps = {
  blogPosts: LiveBlogPost[];
};

function Field({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  const className =
    "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring";
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {multiline ? (
        <textarea
          className={`${className} min-h-24 resize-y leading-relaxed`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          className={className}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </label>
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

export default function LiveEditor({ blogPosts }: LiveEditorProps) {
  const [copy, setCopy] = useState<LiveCopy>(() => extractLiveCopy());
  const [posts, setPosts] = useState<LiveBlogPost[]>(blogPosts);
  const [previewKey, setPreviewKey] = useState(0);
  const [status, setStatus] = useState("Live preview is ready.");
  const [saving, setSaving] = useState(false);
  const payload = useMemo(() => ({ copy, blogPosts: posts }), [copy, posts]);

  useEffect(() => {
    applyLiveCopy(copy);
    setPreviewKey((value) => value + 1);
  }, [copy]);

  const updateCopy = (updater: (current: LiveCopy) => LiveCopy) => {
    setCopy((current) => updater(current));
    setStatus("Preview updated. Save to keep these changes.");
  };

  const save = async () => {
    setSaving(true);
    setStatus("Saving…");
    try {
      const response = await fetch("/__live-copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Save failed");
      }
      setStatus("Saved to the site files.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex h-dvh min-h-0 flex-row bg-background text-foreground">
      <aside className="flex h-dvh w-[min(100%,340px)] shrink-0 flex-col border-r border-border">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Edit text</p>
            <p className="text-xs text-muted-foreground">{status}</p>
          </div>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
          >
            {saving ? "Saving" : "Save"}
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <Group title="Hero">
            <Field
              label="Name"
              value={copy.name}
              onChange={(name) => updateCopy((current) => ({ ...current, name }))}
            />
            <Field
              label="Intro"
              multiline
              value={copy.description}
              onChange={(description) =>
                updateCopy((current) => ({ ...current, description }))
              }
            />
          </Group>

          <Group title="About">
            <Field
              label="Heading"
              value={copy.sections.about.heading}
              onChange={(heading) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    about: { heading },
                  },
                }))
              }
            />
            <Field
              label="Summary"
              multiline
              value={copy.summary}
              onChange={(summary) =>
                updateCopy((current) => ({ ...current, summary }))
              }
            />
          </Group>

          <Group title="Selected programs">
            <Field
              label="Label"
              value={copy.sections.projects.label}
              onChange={(label) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    projects: { ...current.sections.projects, label },
                  },
                }))
              }
            />
            <Field
              label="Heading"
              value={copy.sections.projects.heading}
              onChange={(heading) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    projects: { ...current.sections.projects, heading },
                  },
                }))
              }
            />
            <Field
              label="Intro"
              multiline
              value={copy.sections.projects.text}
              onChange={(text) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    projects: { ...current.sections.projects, text },
                  },
                }))
              }
            />
            {copy.projects.map((project, index) => (
              <div key={`project-${index}`} className="flex flex-col gap-3 border-t border-border pt-3">
                <Field
                  label={`Program ${index + 1} title`}
                  value={project.title}
                  onChange={(title) =>
                    updateCopy((current) => ({
                      ...current,
                      projects: current.projects.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, title } : item,
                      ),
                    }))
                  }
                />
                <Field
                  label="Dates"
                  value={project.dates}
                  onChange={(dates) =>
                    updateCopy((current) => ({
                      ...current,
                      projects: current.projects.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, dates } : item,
                      ),
                    }))
                  }
                />
                <Field
                  label="Description"
                  multiline
                  value={project.description}
                  onChange={(description) =>
                    updateCopy((current) => ({
                      ...current,
                      projects: current.projects.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, description } : item,
                      ),
                    }))
                  }
                />
              </div>
            ))}
          </Group>

          <Group title="Experience">
            <Field
              label="Heading"
              value={copy.sections.work.heading}
              onChange={(heading) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    work: { ...current.sections.work, heading },
                  },
                }))
              }
            />
            {copy.work.map((job, index) => (
              <div key={`work-${index}`} className="flex flex-col gap-3 border-t border-border pt-3">
                <Field
                  label="Company"
                  value={job.company}
                  onChange={(company) =>
                    updateCopy((current) => ({
                      ...current,
                      work: current.work.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, company } : item,
                      ),
                    }))
                  }
                />
                <Field
                  label="Title"
                  value={job.title}
                  onChange={(title) =>
                    updateCopy((current) => ({
                      ...current,
                      work: current.work.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, title } : item,
                      ),
                    }))
                  }
                />
                <Field
                  label="Description"
                  multiline
                  value={job.description}
                  onChange={(description) =>
                    updateCopy((current) => ({
                      ...current,
                      work: current.work.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, description } : item,
                      ),
                    }))
                  }
                />
              </div>
            ))}
          </Group>

          <Group title="Leadership focus">
            <Field
              label="Heading"
              value={copy.sections.skills.heading}
              onChange={(heading) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    skills: { heading },
                  },
                }))
              }
            />
            {copy.skills.map((skill, index) => (
              <Field
                key={`skill-${index}`}
                label={`Skill ${index + 1}`}
                value={skill}
                onChange={(name) =>
                  updateCopy((current) => ({
                    ...current,
                    skills: current.skills.map((item, itemIndex) =>
                      itemIndex === index ? name : item,
                    ),
                  }))
                }
              />
            ))}
          </Group>

          <Group title="Writing">
            <Field
              label="Label"
              value={copy.sections.blog.label}
              onChange={(label) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    blog: { ...current.sections.blog, label },
                  },
                }))
              }
            />
            <Field
              label="Heading"
              value={copy.sections.blog.heading}
              onChange={(heading) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    blog: { ...current.sections.blog, heading },
                  },
                }))
              }
            />
            <Field
              label="Intro"
              multiline
              value={copy.sections.blog.text}
              onChange={(text) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    blog: { ...current.sections.blog, text },
                  },
                }))
              }
            />
            {posts.map((post, index) => (
              <div key={post.id} className="flex flex-col gap-3 border-t border-border pt-3">
                <Field
                  label="Post title"
                  value={post.title}
                  onChange={(title) => {
                    setPosts((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, title } : item,
                      ),
                    );
                    setStatus("Preview updated. Save to keep these changes.");
                  }}
                />
                <Field
                  label="Post summary"
                  multiline
                  value={post.summary ?? ""}
                  onChange={(summary) => {
                    setPosts((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, summary } : item,
                      ),
                    );
                    setStatus("Preview updated. Save to keep these changes.");
                  }}
                />
              </div>
            ))}
          </Group>

          <Group title="Talks">
            <Field
              label="Heading"
              value={copy.sections.talks.heading}
              onChange={(heading) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    talks: { ...current.sections.talks, heading },
                  },
                }))
              }
            />
            <Field
              label="Intro"
              multiline
              value={copy.sections.talks.text}
              onChange={(text) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    talks: { ...current.sections.talks, text },
                  },
                }))
              }
            />
            {copy.talks.map((talk, index) => (
              <Field
                key={`talk-${index}`}
                label={`Talk ${index + 1}`}
                value={talk}
                onChange={(title) =>
                  updateCopy((current) => ({
                    ...current,
                    talks: current.talks.map((item, itemIndex) =>
                      itemIndex === index ? title : item,
                    ),
                  }))
                }
              />
            ))}
          </Group>

          <Group title="Community">
            <Field
              label="Heading"
              value={copy.sections.hackathons.heading}
              onChange={(heading) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    hackathons: { ...current.sections.hackathons, heading },
                  },
                }))
              }
            />
            <Field
              label="Intro"
              multiline
              value={copy.sections.hackathons.text}
              onChange={(text) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    hackathons: { ...current.sections.hackathons, text },
                  },
                }))
              }
            />
            {copy.hackathons.map((item, index) => (
              <div key={`community-${index}`} className="flex flex-col gap-3 border-t border-border pt-3">
                <Field
                  label="Title"
                  value={item.title}
                  onChange={(title) =>
                    updateCopy((current) => ({
                      ...current,
                      hackathons: current.hackathons.map((entry, itemIndex) =>
                        itemIndex === index ? { ...entry, title } : entry,
                      ),
                    }))
                  }
                />
                <Field
                  label="Description"
                  multiline
                  value={item.description}
                  onChange={(description) =>
                    updateCopy((current) => ({
                      ...current,
                      hackathons: current.hackathons.map((entry, itemIndex) =>
                        itemIndex === index ? { ...entry, description } : entry,
                      ),
                    }))
                  }
                />
              </div>
            ))}
          </Group>

          <Group title="Education">
            <Field
              label="Heading"
              value={copy.sections.education.heading}
              onChange={(heading) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    education: { heading },
                  },
                }))
              }
            />
            {copy.education.map((item, index) => (
              <div key={`education-${index}`} className="flex flex-col gap-3 border-t border-border pt-3">
                <Field
                  label="School"
                  value={item.school}
                  onChange={(school) =>
                    updateCopy((current) => ({
                      ...current,
                      education: current.education.map((entry, itemIndex) =>
                        itemIndex === index ? { ...entry, school } : entry,
                      ),
                    }))
                  }
                />
                <Field
                  label="Degree"
                  value={item.degree}
                  onChange={(degree) =>
                    updateCopy((current) => ({
                      ...current,
                      education: current.education.map((entry, itemIndex) =>
                        itemIndex === index ? { ...entry, degree } : entry,
                      ),
                    }))
                  }
                />
              </div>
            ))}
          </Group>

          <Group title="Contact">
            <Field
              label="Heading"
              value={copy.sections.contact.heading}
              onChange={(heading) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    contact: { ...current.sections.contact, heading },
                  },
                }))
              }
            />
            <Field
              label="Email"
              value={copy.contactEmail}
              onChange={(contactEmail) =>
                updateCopy((current) => ({ ...current, contactEmail }))
              }
            />
            <Field
              label="Contact text"
              multiline
              value={copy.sections.contact.text}
              onChange={(text) =>
                updateCopy((current) => ({
                  ...current,
                  sections: {
                    ...current.sections,
                    contact: { ...current.sections.contact, text },
                  },
                }))
              }
            />
          </Group>
        </div>
      </aside>
      <main className="relative min-h-0 flex-1 overflow-y-auto bg-background">
        <div className="absolute inset-x-0 top-0 h-25 overflow-hidden">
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
        <div className="relative z-10 mx-auto max-w-2xl px-6 py-12 pb-24 sm:py-24">
          <HomePage key={previewKey} blogPosts={posts} />
        </div>
        <NavbarIsland />
      </main>
    </div>
  );
}
