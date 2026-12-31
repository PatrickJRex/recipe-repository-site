import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { editorSecrets, type EditorSecrets } from "@/lib/editor-config";

const COOKIE = "recipe_editor";
const MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

export function isCorrectPassword(attempt: string, { password }: EditorSecrets) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(attempt), digest(password));
}

export async function startSession(secrets: EditorSecrets) {
  const expires = String(Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires, secrets)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function hasSession() {
  // Read the cookie first so that nothing below runs while prerendering.
  const value = (await cookies()).get(COOKIE)?.value;
  const secrets = editorSecrets();
  if (!value || !secrets) return false;

  // Expiry depends on the time, which a runtime prefetch must not capture.
  await io();
  const [expires, signature, ...rest] = value.split(".");
  if (!signature || rest.length > 0) return false;

  const expected = Buffer.from(sign(expires, secrets));
  const actual = Buffer.from(signature);
  return (
    actual.length === expected.length &&
    timingSafeEqual(actual, expected) &&
    Number(expires) > Date.now() / 1000
  );
}

// The key includes the GitHub token so a stolen cookie can't be used to guess
// the password offline. Changing either secret signs everyone out.
function sign(expires: string, { password, token }: EditorSecrets) {
  const key = createHmac("sha256", token)
    .update(`recipe-box session\0${password}`)
    .digest();
  return createHmac("sha256", key).update(expires).digest("base64url");
}
