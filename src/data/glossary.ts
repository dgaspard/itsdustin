/**
 * Technical terms that blog posts explain on hover.
 * Keys match case-insensitively. Add plural forms as separate entries.
 * Inline code such as `Map` or `userId` is matched by the same keys.
 *
 * Set prose: false for short words that are also ordinary English.
 * Those still match when written as inline code, and they match in prose
 * on posts whose series is "ai-security".
 */
export type GlossaryEntry = {
  definition: string;
  prose?: boolean;
};

export const GLOSSARY: Record<string, GlossaryEntry> = {
  "context window": {
    definition:
      "All the text a model can consider at once: the system prompt, the conversation, and any documents or tool results the app adds.",
  },
  "system prompt": {
    definition:
      "Instructions the application sends ahead of the user's message to set the model's role and limits. The model treats them as text, so they guide it without enforcing anything.",
  },
  "system prompts": {
    definition:
      "Instructions the application sends ahead of the user's message to set the model's role and limits. The model treats them as text, so they guide it without enforcing anything.",
  },
  tool: {
    prose: false,
    definition:
      "A function the application lets a model request, such as looking up an order. The application decides whether the request actually runs.",
  },
  tools: {
    prose: false,
    definition:
      "Functions the application lets a model request, such as looking up an order. The application decides whether each request actually runs.",
  },
  Map: {
    definition:
      "A JavaScript collection of keys and values. Unlike a plain object, it returns only keys you added, never built-in names such as constructor.",
  },
  constructor: {
    definition:
      "A property every plain JavaScript object inherits. Looking up an unknown name such as constructor on a plain object can return a function instead of nothing.",
  },
  userId: {
    definition:
      "The identifier of the signed-in user. Secure code takes it from the server's session, never from the model or the browser.",
  },
  "session.userId": {
    definition:
      "The identifier of the signed-in user. Secure code takes it from the server's session, never from the model or the browser.",
  },
  handleRequest: {
    definition:
      "The function that takes a signed-in session and a customer message, asks the model for a proposal, and runs the checks before any action.",
  },
  approve: {
    prose: false,
    definition:
      "The function a reviewer calls to pay a pending refund. It is kept off the assistant's tool list, so the model cannot approve its own request.",
  },
  "URL.canParse": {
    definition:
      "A JavaScript check that returns whether a string is a valid URL, without throwing an error. This sample uses it before reading a link.",
  },
  audit: {
    prose: false,
    definition:
      "The log of each proposal, denial, and approval in this sample. It records who asked, what was proposed, and what the code decided.",
  },
  "audit.log": {
    definition:
      "The file this sample appends each audit entry to. Run show-audit.mjs after the tests to print it.",
  },
  "show-audit.mjs": {
    definition:
      "The script that reads audit.log and prints each recorded request and approval.",
  },
  record: {
    prose: false,
    definition:
      "The function that adds one audit entry in memory and appends the same entry to audit.log.",
  },
};
