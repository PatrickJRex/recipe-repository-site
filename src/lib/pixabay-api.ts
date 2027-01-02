import "server-only";
import type { RecipePhoto } from "@/lib/recipe-schema";
import {
  isPixabayImageUrl,
  isPixabayPageUrl,
  pixabayUserUrl,
} from "@/lib/pixabay";
import { storedPhotoUrl } from "@/lib/recipe-photo-files";
import { savePhotoBytes } from "@/lib/recipe-photos-store";

export type PixabaySearchHit = {
  id: string;
  thumb: string;
  alt: string;
  photographer: string;
  photographerUrl: string;
  photoUrl: string;
};

const UNCONFIGURED =
  "Photo search isn’t set up yet. The site needs the PIXABAY_API_KEY secret.";

export function pixabayApiKey() {
  return process.env.PIXABAY_API_KEY || null;
}

export function pixabayUnconfigured() {
  return UNCONFIGURED;
}

export async function searchPixabayPhotos(query: string) {
  const hits = await pixabaySearch({ q: query, per_page: "12" });
  return hits.flatMap((photo) => {
    const hit = toHit(photo);
    return hit ? [hit] : [];
  });
}

export async function savePixabayPhoto(id: string, alt: string) {
  const [photo] = await pixabaySearch({ id });
  if (!photo) throw new PixabayError(404, "That photo couldn’t be found.");

  const hit = toHit(photo);
  if (!hit) throw new PixabayError(502, "Pixabay returned a photo the site can’t use.");

  const downloadUrl = photo.largeImageURL || photo.webformatURL;
  if (!downloadUrl || !isPixabayImageUrl(downloadUrl)) {
    throw new PixabayError(502, "Pixabay didn’t return a photo the site can save.");
  }

  const image = await fetch(downloadUrl, { cache: "no-store" });
  if (!image.ok) {
    throw new PixabayError(502, "The photo couldn’t be downloaded from Pixabay.");
  }

  const bytes = Buffer.from(await image.arrayBuffer());
  const fileName = await savePhotoBytes(`pixabay-${hit.id}`, bytes);
  const saved: RecipePhoto = {
    url: storedPhotoUrl(fileName),
    alt: alt.trim() || hit.alt,
    photographer: hit.photographer,
    photographerUrl: hit.photographerUrl,
    photoUrl: hit.photoUrl,
  };
  return saved;
}

export class PixabayError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type PixabayPhoto = {
  id: number;
  pageURL: string;
  tags: string;
  previewURL: string;
  webformatURL: string;
  largeImageURL?: string;
  user_id: number;
  user: string;
};

async function pixabaySearch(params: Record<string, string>) {
  const key = pixabayApiKey();
  if (!key) throw new PixabayError(503, UNCONFIGURED);

  const url = new URL("https://pixabay.com/api/");
  url.searchParams.set("key", key);
  url.searchParams.set("image_type", "photo");
  url.searchParams.set("safesearch", "true");
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }

  const response = await fetch(url, { next: { revalidate: 86_400 } });
  if (!response.ok) {
    throw new PixabayError(
      502,
      response.status === 400 || response.status === 401
        ? "The Pixabay API key was refused."
        : "Pixabay couldn’t complete that request.",
    );
  }

  const body = (await response.json()) as { hits?: PixabayPhoto[] };
  return body.hits ?? [];
}

function toHit(photo: PixabayPhoto): PixabaySearchHit | null {
  const photographer = photo.user?.trim();
  const photographerUrl = pixabayUserUrl(photographer, photo.user_id);
  const hit = {
    id: String(photo.id),
    thumb: photo.previewURL || photo.webformatURL,
    alt: photo.tags?.trim() || "Recipe photo",
    photographer,
    photographerUrl,
    photoUrl: photo.pageURL,
  };
  if (
    !/^[0-9]+$/.test(hit.id) ||
    !hit.photographer ||
    !isPixabayImageUrl(hit.thumb) ||
    !isPixabayPageUrl(hit.photographerUrl) ||
    !isPixabayPageUrl(hit.photoUrl)
  ) {
    return null;
  }
  return hit;
}
