const DEFAULT_SECRET = "starfolio-comment-captcha";

export function commentAdminSecret(secret?: string) {
  return secret || DEFAULT_SECRET;
}

export function canOpenCommentInbox(secret?: string) {
  if (import.meta.env.DEV) return true;
  return Boolean(secret);
}

export function isCommentInboxAuthorized(
  provided: string | null | undefined,
  secret?: string,
) {
  if (!canOpenCommentInbox(secret)) return false;
  if (import.meta.env.DEV && !provided) return true;
  return Boolean(provided) && provided === commentAdminSecret(secret);
}
