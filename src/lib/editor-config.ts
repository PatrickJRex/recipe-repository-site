import "server-only";

export const repository =
  process.env.GITHUB_REPOSITORY || "PatrickJRex/recipe-repository-site";
export const branch = process.env.GITHUB_BRANCH || "main";

export const NOT_CONFIGURED =
  "Saving isn’t set up yet. The site needs the ADMIN_PASSWORD and GITHUB_TOKEN secrets.";

export type EditorSecrets = { password: string; token: string };

/** Null until both secrets are set, and nothing can be saved before then. */
export function editorSecrets(): EditorSecrets | null {
  const password = process.env.ADMIN_PASSWORD;
  const token = process.env.GITHUB_TOKEN;
  return password && token ? { password, token } : null;
}
