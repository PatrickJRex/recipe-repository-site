import "server-only";
import { refusal } from "@/lib/api-request";
import { editorSecrets, NOT_CONFIGURED } from "@/lib/editor-config";
import { hasSession } from "@/lib/session";

const SIGNED_OUT = "You’re signed out. Enter the password again.";

export async function requireEditor() {
  if (!editorSecrets()) return refusal(503, NOT_CONFIGURED);
  if (!(await hasSession())) return refusal(401, SIGNED_OUT);
  return null;
}
