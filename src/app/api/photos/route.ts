import { refusal, refuseCrossSite } from "@/lib/api-request";
import { requireEditor } from "@/lib/editor-api";
import { storedPhotoUrl } from "@/lib/recipe-photo-files";
import {
  PhotoStoreError,
  saveUploadedPhoto,
} from "@/lib/recipe-photos-store";

/** Saves an uploaded recipe photo and returns the stored photo record. */
export async function POST(request: Request) {
  const crossSite = refuseCrossSite(request);
  if (crossSite) return crossSite;

  const denied = await requireEditor();
  if (denied) return denied;

  const form = await request.formData().catch(() => null);
  const file = form?.get("photo");
  if (!(file instanceof File)) {
    return refusal(400, "Choose a photo to upload.");
  }

  const alt =
    (typeof form?.get("alt") === "string" && String(form.get("alt")).trim()) ||
    "Recipe photo";

  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const fileName = await saveUploadedPhoto(bytes);
    return Response.json({
      photo: { url: storedPhotoUrl(fileName), alt },
    });
  } catch (error) {
    if (error instanceof PhotoStoreError) {
      return refusal(error.status, error.message);
    }
    throw error;
  }
}
