import "server-only";
import { branch, repository } from "@/lib/editor-config";

const API = process.env.GITHUB_API_URL || "https://api.github.com";

export class GitHubError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function readRecipeFiles(token: string) {
  const response = await send(token, `content/recipes?ref=${ref()}`);
  if (!response.ok) throw await failure(response);
  const entries: { name: string; type: string }[] = await response.json();

  return Promise.all(
    entries
      .filter(({ name, type }) => type === "file" && name.endsWith(".json"))
      .map(async ({ name }) => {
        const file = await readRecipeFile(token, name);
        if (!file) throw new GitHubError(404, `${name} disappeared.`);
        return { fileName: name, text: file.text };
      }),
  );
}

/** Returns null when GitHub has no such file, or can't see the repository. */
export async function readRecipeFile(token: string, fileName: string) {
  const response = await send(
    token,
    `content/recipes/${encodeURIComponent(fileName)}?ref=${ref()}`,
  );
  if (response.status === 404) return null;
  if (!response.ok) throw await failure(response);

  const file: { content: string; sha: string } = await response.json();
  return {
    text: Buffer.from(file.content, "base64").toString("utf8"),
    sha: file.sha,
  };
}

/** Returns null when GitHub has no such file, or can't see the repository. */
export async function readRepoFile(token: string, path: string) {
  const response = await send(token, `${path}?ref=${ref()}`);
  if (response.status === 404) return null;
  if (!response.ok) throw await failure(response);

  const file: { content: string; sha: string } = await response.json();
  return {
    bytes: Buffer.from(file.content, "base64"),
    sha: file.sha,
  };
}

/** Creates the file, or updates the version identified by `sha`. */
export async function writeRecipeFile(
  token: string,
  {
    fileName,
    text,
    sha,
    message,
  }: { fileName: string; text: string; sha?: string; message: string },
) {
  return writeRepoFile(token, {
    path: `content/recipes/${fileName}`,
    bytes: Buffer.from(text),
    sha,
    message,
  });
}

/** Creates the file, or updates the version identified by `sha`. */
export async function writeRepoFile(
  token: string,
  {
    path,
    bytes,
    sha,
    message,
  }: { path: string; bytes: Buffer; sha?: string; message: string },
) {
  const response = await send(token, path, {
    method: "PUT",
    body: JSON.stringify({
      message,
      content: bytes.toString("base64"),
      branch,
      sha,
    }),
  });
  if (!response.ok) throw await failure(response, { path, sha });

  const saved: { content: { sha: string } } = await response.json();
  return { sha: saved.content.sha };
}

function ref() {
  return encodeURIComponent(branch);
}

async function send(token: string, path: string, init?: RequestInit) {
  try {
    return await fetch(`${API}/repos/${repository}/contents/${path}`, {
      ...init,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "User-Agent": "recipe-box",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new GitHubError(
      502,
      "GitHub couldn’t be reached. Check the connection and try again.",
    );
  }
}

async function failure(
  response: Response,
  write?: { path: string; sha?: string },
) {
  const body = (await response.json().catch(() => null)) as {
    message?: string;
  } | null;
  const said = body?.message ?? "";
  const { status } = response;

  let reason = `GitHub refused the request (${status}).`;
  if (status === 401) {
    reason = "GitHub rejected the token. It may be mistyped or expired.";
  } else if (response.headers.get("x-ratelimit-remaining") === "0") {
    reason = "GitHub’s request limit was reached. Try again later.";
  } else if (status === 403) {
    reason = `The token isn’t allowed to write to ${repository}. It needs read and write access to contents.`;
  } else if (status === 404) {
    reason = `GitHub couldn’t find ${repository} on branch ${branch}, or the token can’t see it.`;
  } else if (write?.sha && status === 409) {
    reason =
      "This recipe changed on GitHub after you opened it. Reload the page to get the latest version, then make your changes again.";
  } else if (write && !write.sha && status === 422 && said.includes("sha")) {
    reason = `A recipe is already saved as ${write.path}. Change the address, or edit that recipe instead.`;
  }

  return new GitHubError(status, said ? `${reason} GitHub said: ${said}` : reason);
}
