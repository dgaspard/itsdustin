/// <reference types="astro/client" />

interface CommentKVNamespace {
  get(key: string, type: "json"): Promise<unknown>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  list(options?: { prefix?: string }): Promise<{
    keys: { name: string }[];
  }>;
}

declare module "cloudflare:workers" {
  export const env: {
    SESSION?: CommentKVNamespace;
    COMMENTS?: CommentKVNamespace;
    COMMENT_SECRET?: string;
  };
}
