export type PostResult =
  | { ok: true }
  | { ok: false; status: number; error: string; problems: string[] };

export async function postJson(url: string, body: unknown): Promise<PostResult> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return {
      ok: false,
      status: 0,
      error: "The site couldn’t be reached. Check your connection and try again.",
      problems: [],
    };
  }
  if (response.ok) return { ok: true };

  const failure = await response.json().catch(() => null);
  return {
    ok: false,
    status: response.status,
    error: failure?.error ?? `The server failed (${response.status}).`,
    problems: failure?.problems ?? [],
  };
}
