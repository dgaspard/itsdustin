const encoder = new TextEncoder();
const CAPTCHA_TTL_MS = 5 * 60 * 1000;

type CaptchaChallenge = {
  prompt: string;
  token: string;
};

async function hmac(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return [...new Uint8Array(signature)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function randomInt(min: number, max: number) {
  const range = max - min + 1;
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return min + (buffer[0] % range);
}

export async function createCaptcha(
  secret = "starfolio-comment-captcha",
): Promise<CaptchaChallenge> {
  const left = randomInt(2, 12);
  const right = randomInt(2, 12);
  const useMultiply = randomInt(0, 1) === 1;
  const answer = useMultiply ? left * right : left + right;
  const prompt = useMultiply
    ? `What is ${left} × ${right}?`
    : `What is ${left} + ${right}?`;
  const expiresAt = Date.now() + CAPTCHA_TTL_MS;
  const nonce = crypto.randomUUID();
  const signature = await hmac(`${answer}:${expiresAt}:${nonce}`, secret);
  return {
    prompt,
    token: `${expiresAt}.${nonce}.${signature}`,
  };
}

export async function verifyCaptcha(
  token: string,
  answer: string,
  secret = "starfolio-comment-captcha",
) {
  const [expiresAtRaw, nonce, signature] = token.split(".");
  const expiresAt = Number(expiresAtRaw);
  const numericAnswer = Number(answer.trim());

  if (!expiresAtRaw || !nonce || !signature || !Number.isFinite(expiresAt)) {
    return false;
  }
  if (Date.now() > expiresAt || !Number.isInteger(numericAnswer)) {
    return false;
  }

  const expected = await hmac(`${numericAnswer}:${expiresAt}:${nonce}`, secret);
  return expected === signature;
}
