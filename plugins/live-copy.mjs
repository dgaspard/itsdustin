import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

function skipWhitespace(source, index) {
  let i = index;
  while (i < source.length && /\s/.test(source[i])) i += 1;
  return i;
}

function readStringLiteral(source, start) {
  if (source[start] !== '"') {
    throw new Error(`Expected string literal at index ${start}`);
  }
  let i = start + 1;
  let value = "";
  while (i < source.length) {
    const char = source[i];
    if (char === "\\") {
      const next = source[i + 1];
      if (next === "n") value += "\n";
      else if (next === "t") value += "\t";
      else value += next ?? "";
      i += 2;
      continue;
    }
    if (char === '"') {
      return { value, end: i + 1 };
    }
    value += char;
    i += 1;
  }
  throw new Error("Unterminated string literal");
}

function findKey(source, key, fromIndex = 0) {
  let index = fromIndex;
  while (index < source.length) {
    const found = source.indexOf(`${key}:`, index);
    if (found === -1) break;
    const previous = found === 0 ? "" : source[found - 1];
    if (!/[A-Za-z0-9_]/.test(previous)) {
      return found + key.length + 1;
    }
    index = found + 1;
  }
  throw new Error(`Could not find key "${key}"`);
}

function replaceStringField(source, key, value, fromIndex = 0, toIndex = source.length) {
  const region = source.slice(fromIndex, toIndex);
  const relative = findKey(region, key, 0);
  const absoluteValueStart = skipWhitespace(source, fromIndex + relative);
  const literal = readStringLiteral(source, absoluteValueStart);
  const next =
    source.slice(0, absoluteValueStart) +
    JSON.stringify(value) +
    source.slice(literal.end);
  return { source: next, end: absoluteValueStart + JSON.stringify(value).length };
}

function findBlock(source, key, fromIndex = 0) {
  const pattern = new RegExp(`(^|\\n)([ \\t]*)${key}:\\s*\\{`, "g");
  pattern.lastIndex = fromIndex;
  const match = pattern.exec(source);
  if (!match) throw new Error(`Could not find block for "${key}"`);
  const braceStart = match.index + match[0].lastIndexOf("{");
  let depth = 0;
  for (let i = braceStart; i < source.length; i += 1) {
    if (source[i] === "{") depth += 1;
    if (source[i] === "}") {
      depth -= 1;
      if (depth === 0) return { start: braceStart, end: i + 1 };
    }
  }
  throw new Error(`Unclosed block for "${key}"`);
}

function findArray(source, key, fromIndex = 0) {
  const pattern = new RegExp(`(^|\\n)([ \\t]*)${key}:\\s*\\[`, "g");
  pattern.lastIndex = fromIndex;
  const match = pattern.exec(source);
  if (!match) throw new Error(`Could not find array for "${key}"`);
  const bracketStart = match.index + match[0].lastIndexOf("[");
  let depth = 0;
  for (let i = bracketStart; i < source.length; i += 1) {
    if (source[i] === "[") depth += 1;
    if (source[i] === "]") {
      depth -= 1;
      if (depth === 0) return { start: bracketStart, end: i + 1 };
    }
  }
  throw new Error(`Unclosed array for "${key}"`);
}

function objectRanges(source, arrayStart, arrayEnd) {
  const ranges = [];
  let depth = 0;
  let start = -1;
  for (let i = arrayStart; i < arrayEnd; i += 1) {
    if (source[i] === "{") {
      if (depth === 0) start = i;
      depth += 1;
    } else if (source[i] === "}") {
      depth -= 1;
      if (depth === 0 && start !== -1) {
        ranges.push({ start, end: i + 1 });
        start = -1;
      }
    }
  }
  return ranges;
}

function replaceStringArray(source, key, values, fromIndex, toIndex) {
  const array = findArray(source, key, fromIndex);
  if (array.end > toIndex) throw new Error(`Array "${key}" is outside the expected block`);
  const indentMatch = source.slice(0, array.start).match(/\n([ \t]*)$/);
  const indent = indentMatch ? indentMatch[1] : "      ";
  const inner = values
    .map((value) => `${indent}  ${JSON.stringify(value)},`)
    .join("\n");
  const nextArray = `[\n${inner}\n${indent}]`;
  return source.slice(0, array.start) + nextArray + source.slice(array.end);
}

export function updateResumeSource(source, copy) {
  let next = source;
  ({ source: next } = replaceStringField(next, "name", copy.name));
  ({ source: next } = replaceStringField(next, "description", copy.description));
  ({ source: next } = replaceStringField(next, "summary", copy.summary));

  const sectionUpdates = [
    ["about", copy.sections.about],
    ["projects", copy.sections.projects],
    ["work", copy.sections.work],
    ["skills", copy.sections.skills],
    ["blog", copy.sections.blog],
    ["talks", copy.sections.talks],
    ["hackathons", copy.sections.hackathons],
    ["education", copy.sections.education],
    ["contact", copy.sections.contact],
  ];

  for (const [key, fields] of sectionUpdates) {
    const sections = findBlock(next, "sections");
    const block = findBlock(next, key, sections.start);
    let cursor = block.start;
    for (const [field, value] of Object.entries(fields)) {
      const replaced = replaceStringField(next, field, String(value), cursor);
      next = replaced.source;
      cursor = replaced.end;
    }
  }

  {
    const skills = findArray(next, "skills");
    const skillCount = objectRanges(next, skills.start, skills.end).length;
    for (let i = skillCount - 1; i >= 0; i -= 1) {
      if (!copy.skills[i]) continue;
      const currentSkills = findArray(next, "skills");
      const skillObjects = objectRanges(next, currentSkills.start, currentSkills.end);
      next = replaceStringField(
        next,
        "name",
        copy.skills[i],
        skillObjects[i].start,
      ).source;
    }
  }

  {
    const talks = findArray(next, "talks");
    const talkCount = objectRanges(next, talks.start, talks.end).length;
    for (let i = talkCount - 1; i >= 0; i -= 1) {
      if (copy.talks[i] == null) continue;
      const currentTalks = findArray(next, "talks");
      const talkObjects = objectRanges(next, currentTalks.start, currentTalks.end);
      next = replaceStringField(
        next,
        "title",
        copy.talks[i],
        talkObjects[i].start,
      ).source;
    }
  }

  ({ source: next } = replaceStringField(next, "email", copy.contactEmail, findKey(next, "contact")));
  next = next.replace(
    /url: "mailto:[^"]*"/,
    `url: ${JSON.stringify(`mailto:${copy.contactEmail}`)}`,
  );

  {
    const workCount = objectRanges(
      next,
      findArray(next, "work").start,
      findArray(next, "work").end,
    ).length;
    for (let i = workCount - 1; i >= 0; i -= 1) {
      const job = copy.work[i];
      if (!job) continue;
      const work = findArray(next, "work");
      const workObjects = objectRanges(next, work.start, work.end);
      let cursor = workObjects[i].start;
      for (const field of ["company", "location", "title", "description"]) {
        const replaced = replaceStringField(next, field, job[field], cursor);
        next = replaced.source;
        cursor = replaced.end;
      }
    }
  }

  {
    const educationCount = objectRanges(
      next,
      findArray(next, "education").start,
      findArray(next, "education").end,
    ).length;
    for (let i = educationCount - 1; i >= 0; i -= 1) {
      const item = copy.education[i];
      if (!item) continue;
      const education = findArray(next, "education");
      const educationObjects = objectRanges(next, education.start, education.end);
      let cursor = educationObjects[i].start;
      for (const field of ["school", "degree"]) {
        const replaced = replaceStringField(next, field, item[field], cursor);
        next = replaced.source;
        cursor = replaced.end;
      }
    }
  }

  {
    const projectCount = objectRanges(
      next,
      findArray(next, "projects").start,
      findArray(next, "projects").end,
    ).length;
    for (let i = projectCount - 1; i >= 0; i -= 1) {
      const project = copy.projects[i];
      if (!project) continue;
      const projects = findArray(next, "projects");
      const projectObjects = objectRanges(next, projects.start, projects.end);
      let cursor = projectObjects[i].start;
      for (const field of ["title", "dates", "description"]) {
        const replaced = replaceStringField(next, field, project[field], cursor);
        next = replaced.source;
        cursor = replaced.end;
      }
      const refreshed = findArray(next, "projects");
      const refreshedObjects = objectRanges(next, refreshed.start, refreshed.end);
      next = replaceStringArray(
        next,
        "technologies",
        project.technologies,
        refreshedObjects[i].start,
        refreshedObjects[i].end,
      );
    }
  }

  {
    const hackathonCount = objectRanges(
      next,
      findArray(next, "hackathons").start,
      findArray(next, "hackathons").end,
    ).length;
    for (let i = hackathonCount - 1; i >= 0; i -= 1) {
      const item = copy.hackathons[i];
      if (!item) continue;
      const hackathons = findArray(next, "hackathons");
      const hackathonObjects = objectRanges(next, hackathons.start, hackathons.end);
      let cursor = hackathonObjects[i].start;
      for (const field of ["title", "dates", "location", "description"]) {
        const replaced = replaceStringField(next, field, item[field], cursor);
        next = replaced.source;
        cursor = replaced.end;
      }
    }
  }

  return next;
}

function replaceFrontmatterField(source, field, value) {
  const pattern = new RegExp(`^${field}:\\s*".*"$`, "m");
  if (!pattern.test(source)) {
    throw new Error(`Could not find frontmatter field "${field}"`);
  }
  return source.replace(pattern, `${field}: ${JSON.stringify(value)}`);
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

function attachLiveCopyMiddleware(server, rootDir) {
  server.middlewares.use(async (req, res, next) => {
    if (!req.url?.startsWith("/__live-copy")) {
      next();
      return;
    }

    if (req.method === "GET" || req.method === "HEAD") {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (req.method !== "POST") {
      res.statusCode = 405;
      res.end("Method not allowed");
      return;
    }

    try {
      const payload = JSON.parse(await readBody(req));
      const resumePath = path.join(rootDir, "src/data/resume.tsx");
      const resumeSource = await readFile(resumePath, "utf8");
      const updatedResume = updateResumeSource(resumeSource, payload.copy);
      await writeFile(resumePath, updatedResume, "utf8");

      for (const post of payload.blogPosts ?? []) {
        const postPath = path.join(rootDir, "src/content/blog", `${post.id}.mdx`);
        let postSource = await readFile(postPath, "utf8");
        postSource = replaceFrontmatterField(postSource, "title", post.title);
        if (typeof post.summary === "string") {
          postSource = replaceFrontmatterField(postSource, "summary", post.summary);
        }
        await writeFile(postPath, postSource, "utf8");
      }

      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ ok: true }));
    } catch (error) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          ok: false,
          error: error instanceof Error ? error.message : "Save failed",
        }),
      );
    }
  });
}

export function liveCopyPlugin(rootDir) {
  return {
    name: "starfolio-live-copy",
    configureServer(server) {
      attachLiveCopyMiddleware(server, rootDir);
    },
  };
}

export function liveCopyIntegration(rootDir) {
  return {
    name: "starfolio-live-copy",
    hooks: {
      // The editor only exists in local development.
      "astro:config:setup": ({ command, injectRoute }) => {
        if (command === "dev") injectRoute({ pattern: "/edit", entrypoint: `${rootDir}/src/pages/_edit.astro` });
      },
      "astro:server:setup": ({ server }) => {
        attachLiveCopyMiddleware(server, rootDir);
      },
    },
  };
}
