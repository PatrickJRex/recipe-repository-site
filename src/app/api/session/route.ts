import { readSameSiteJson, refusal } from "@/lib/api-request";
import { editorSecrets, NOT_CONFIGURED } from "@/lib/editor-config";
import { isCorrectPassword, startSession } from "@/lib/session";

export async function POST(request: Request) {
  const read = await readSameSiteJson(request);
  if ("refused" in read) return read.refused;

  const secrets = editorSecrets();
  if (!secrets) return refusal(503, NOT_CONFIGURED);

  const { password } = read.body;
  if (typeof password !== "string" || !isCorrectPassword(password, secrets)) {
    // Slows down repeated guessing.
    await new Promise((resolve) => setTimeout(resolve, 750));
    return refusal(401, "That password isn’t right.");
  }

  await startSession(secrets);
  return Response.json({ ok: true });
}
