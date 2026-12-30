import { createHmac, randomInt, randomUUID, timingSafeEqual } from "node:crypto";

export const CAPTCHA_TTL_MS = 5 * 60 * 1000;

export function hmac(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("hex");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function createCaptcha(secret: string, now = Date.now()) {
  const left = randomInt(2, 13);
  const right = randomInt(2, 13);
  const multiply = randomInt(0, 2) === 1;
  const answer = multiply ? left * right : left + right;
  const expiresAt = now + CAPTCHA_TTL_MS;
  const nonce = randomUUID();
  return {
    prompt: `What is ${left} ${multiply ? "×" : "+"} ${right}?`,
    token: `${expiresAt}.${nonce}.${hmac(`captcha:${answer}:${expiresAt}:${nonce}`, secret)}`,
  };
}

/** Returns the challenge's nonce and expiry when the answer is right. */
export function verifyCaptcha(token: string, answer: string, secret: string, now = Date.now()) {
  const [expiresRaw, nonce, signature] = token.split(".");
  const expiresAt = Number(expiresRaw);
  if (!expiresRaw || !nonce || !signature || !Number.isFinite(expiresAt)) return null;
  if (!/^[0-9a-f-]{36}$/.test(nonce) || !/^\d{1,4}$/.test(answer.trim())) return null;
  if (now > expiresAt || expiresAt > now + CAPTCHA_TTL_MS) return null;
  const expected = hmac(`captcha:${Number(answer.trim())}:${expiresAt}:${nonce}`, secret);
  return safeEqual(expected, signature) ? { nonce, expiresAt } : null;
}
