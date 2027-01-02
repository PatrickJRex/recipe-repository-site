import { readSameSiteJson, refusal, refuseCrossSite } from "@/lib/api-request";
import { requireEditor } from "@/lib/editor-api";
import {
  pixabayApiKey,
  pixabayUnconfigured,
  PixabayError,
  savePixabayPhoto,
  searchPixabayPhotos,
} from "@/lib/pixabay-api";
import { PhotoStoreError } from "@/lib/recipe-photos-store";

/** Searches Pixabay for recipe photos. The API key stays on the server. */
export async function GET(request: Request) {
  const crossSite = refuseCrossSite(request);
  if (crossSite) return crossSite;

  const denied = await requireEditor();
  if (denied) return denied;
  if (!pixabayApiKey()) return refusal(503, pixabayUnconfigured());

  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (!query) return refusal(400, "Enter a search.");
  if (query.length > 100) return refusal(400, "That search is too long.");

  try {
    return Response.json({ photos: await searchPixabayPhotos(query) });
  } catch (error) {
    return photoFailure(error);
  }
}

/** Downloads a chosen Pixabay photo so the recipe page does not hotlink it. */
export async function POST(request: Request) {
  const read = await readSameSiteJson(request);
  if ("refused" in read) return read.refused;

  const denied = await requireEditor();
  if (denied) return denied;
  if (!pixabayApiKey()) return refusal(503, pixabayUnconfigured());

  const id = read.body.id;
  const alt = typeof read.body.alt === "string" ? read.body.alt : "";
  if (typeof id !== "string" || !/^[0-9]+$/.test(id)) {
    return refusal(400, "That photo can’t be saved.");
  }

  try {
    return Response.json({ photo: await savePixabayPhoto(id, alt) });
  } catch (error) {
    return photoFailure(error);
  }
}

function photoFailure(error: unknown) {
  if (error instanceof PixabayError || error instanceof PhotoStoreError) {
    return refusal(error.status, error.message);
  }
  throw error;
}
