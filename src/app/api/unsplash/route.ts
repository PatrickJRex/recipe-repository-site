import { readSameSiteJson, refusal, refuseCrossSite } from "@/lib/api-request";
import { editorSecrets, NOT_CONFIGURED } from "@/lib/editor-config";
import { hasSession } from "@/lib/session";
import { isUnsplashDownloadLocation } from "@/lib/unsplash";
import {
  searchUnsplashPhotos,
  trackUnsplashDownload,
  UnsplashError,
  unsplashAccessKey,
  unsplashUnconfigured,
} from "@/lib/unsplash-api";

const SIGNED_OUT = "You’re signed out. Enter the password again.";

/** Searches Unsplash for recipe photos. The access key stays on the server. */
export async function GET(request: Request) {
  const crossSite = refuseCrossSite(request);
  if (crossSite) return crossSite;

  const denied = await requireEditor();
  if (denied) return denied;

  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (!query) return refusal(400, "Enter a search.");
  if (query.length > 80) return refusal(400, "That search is too long.");

  try {
    return Response.json({ photos: await searchUnsplashPhotos(query) });
  } catch (error) {
    return unsplashFailure(error);
  }
}

/** Records that a photo was chosen, as Unsplash asks of API apps. */
export async function POST(request: Request) {
  const read = await readSameSiteJson(request);
  if ("refused" in read) return read.refused;

  const denied = await requireEditor();
  if (denied) return denied;

  const downloadLocation = read.body.downloadLocation;
  if (
    typeof downloadLocation !== "string" ||
    !isUnsplashDownloadLocation(downloadLocation)
  ) {
    return refusal(400, "That photo can’t be recorded.");
  }

  try {
    await trackUnsplashDownload(downloadLocation);
    return Response.json({ ok: true });
  } catch (error) {
    return unsplashFailure(error);
  }
}

async function requireEditor() {
  if (!editorSecrets()) return refusal(503, NOT_CONFIGURED);
  if (!(await hasSession())) return refusal(401, SIGNED_OUT);
  if (!unsplashAccessKey()) return refusal(503, unsplashUnconfigured());
  return null;
}

function unsplashFailure(error: unknown) {
  if (error instanceof UnsplashError) {
    return refusal(error.status, error.message);
  }
  throw error;
}
