import "server-only";

export function refusal(status: number, error: string, problems?: string[]) {
  return Response.json({ error, problems }, { status });
}

/** Refuses a request sent by another site. */
export function refuseCrossSite(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    return refusal(403, "Requests from other sites aren’t allowed.");
  }
  return null;
}

/**
 * Reads the JSON body of a state-changing request, refusing one sent by another
 * site. Requiring a JSON content type also stops plain cross-site form posts
 * from browsers that don't send Sec-Fetch-Site.
 */
export async function readSameSiteJson(
  request: Request,
): Promise<{ body: Record<string, unknown> } | { refused: Response }> {
  const crossSite = refuseCrossSite(request);
  if (crossSite) return { refused: crossSite };
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return { refused: refusal(415, "The request must be JSON.") };
  }

  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === "object"
    ? { body: body as Record<string, unknown> }
    : { refused: refusal(400, "The request wasn’t valid JSON.") };
}
