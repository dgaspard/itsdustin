import { GLOSSARY, type GlossaryEntry } from "../data/glossary.ts";

type Node = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

type FileLike = {
  path?: string;
  history?: string[];
  data?: { astro?: { frontmatter?: { series?: string } } };
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const entries = Object.entries(GLOSSARY)
  .map(([term, entry]) => [term.toLowerCase(), entry] as const)
  .sort((a, b) => b[0].length - a[0].length);

const byTerm = new Map(entries);
const longestTerm = Math.max(...entries.map(([term]) => term.length));

const patternFor = (includeAmbiguous: boolean) => {
  const terms = entries
    .filter(([, entry]) => includeAmbiguous || entry.prose !== false)
    .map(([term]) => term);
  return new RegExp(`(?<![\\w-])(${terms.map(escape).join("|")})(?![\\w-])`, "gi");
};

const ALWAYS = patternFor(false);
const WITH_AMBIGUOUS = patternFor(true);

// Links and headings keep their own behavior. Code blocks are walked separately.
const SKIP = new Set(["a", "h1", "h2", "h3", "h4", "h5", "h6", "script", "style"]);

const text = (value: string): Node => ({ type: "text", value });

const classNames = (node: Node) => {
  const value = node.properties?.className;
  return Array.isArray(value) ? value.map(String) : String(value ?? "").split(/\s+/);
};

const isGlossaryTerm = (node: Node) => classNames(node).includes("glossary-term");
const isGlossaryDefinition = (node: Node) => classNames(node).includes("glossary-definition");

function lookup(term: string): GlossaryEntry | undefined {
  return byTerm.get(term.toLowerCase());
}

function termNode(label: Node | Node[], entry: GlossaryEntry, spoken: string): Node {
  const labels = Array.isArray(label) ? label : [label];
  return {
    type: "element",
    tagName: "span",
    properties: {
      className: ["glossary-term"],
      ariaLabel: `${spoken}: ${entry.definition}`,
    },
    children: [
      ...labels,
      {
        type: "element",
        tagName: "span",
        properties: { className: ["glossary-definition"], ariaHidden: "true" },
        children: [text(entry.definition)],
      },
    ],
  };
}

function splitText(value: string, pattern: RegExp): Node[] | null {
  const parts: Node[] = [];
  let last = 0;
  pattern.lastIndex = 0;
  for (const match of value.matchAll(pattern)) {
    const start = match.index ?? 0;
    const entry = lookup(match[0]);
    if (!entry) continue;
    if (start > last) parts.push(text(value.slice(last, start)));
    parts.push(termNode(text(match[0]), entry, match[0]));
    last = start + match[0].length;
  }
  if (parts.length === 0) return null;
  if (last < value.length) parts.push(text(value.slice(last)));
  return parts;
}

const textOf = (node: Node): string =>
  node.type === "text" ? node.value ?? "" : (node.children ?? []).map(textOf).join("");

const visibleText = (node: Node): string => {
  if (isGlossaryDefinition(node)) return "";
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(visibleText).join("");
};

function wrapAdjacent(children: Node[]): Node[] {
  const next: Node[] = [];
  let i = 0;
  while (i < children.length) {
    if (isGlossaryTerm(children[i]) || isGlossaryDefinition(children[i])) {
      next.push(children[i]);
      i += 1;
      continue;
    }

    let spoken = "";
    let best: { end: number; spoken: string; entry: GlossaryEntry } | null = null;
    for (let j = i; j < children.length; j++) {
      if (isGlossaryTerm(children[j]) || isGlossaryDefinition(children[j])) break;
      spoken += visibleText(children[j]);
      if (spoken.length > longestTerm) break;
      const entry = lookup(spoken);
      if (entry) best = { end: j, spoken, entry };
    }

    if (best && best.end > i) {
      next.push(termNode(children.slice(i, best.end + 1), best.entry, best.spoken));
      i = best.end + 1;
    } else {
      next.push(children[i]);
      i += 1;
    }
  }
  return next;
}

function walk(node: Node, pattern: RegExp, inCode = false) {
  if (!node.children) return;
  const next: Node[] = [];
  for (const child of node.children) {
    if (child.type === "text" && child.value) {
      next.push(...(splitText(child.value, pattern) ?? [child]));
    } else if (child.type === "element" && child.tagName === "code" && !inCode) {
      const spoken = textOf(child).trim();
      const entry = lookup(spoken);
      next.push(entry ? termNode(child, entry, spoken) : child);
    } else if (child.type === "element" && SKIP.has(child.tagName ?? "")) {
      next.push(child);
    } else {
      walk(child, pattern, inCode || child.tagName === "pre");
      if (inCode || child.tagName === "pre") {
        child.children = wrapAdjacent(child.children ?? []);
      }
      next.push(child);
    }
  }
  node.children = inCode ? wrapAdjacent(next) : next;
}

/** Wraps glossary terms in blog posts with a definition shown on hover. */
export function rehypeGlossary() {
  return (tree: Node, file: FileLike) => {
    const path = file.path ?? file.history?.[0] ?? "";
    if (!/[/\\]content[/\\]blog[/\\]/.test(path)) return;
    const series = file.data?.astro?.frontmatter?.series;
    walk(tree, series === "ai-security" ? WITH_AMBIGUOUS : ALWAYS);
  };
}
