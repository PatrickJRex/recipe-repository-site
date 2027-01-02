import "server-only";
import type { RecipePhoto } from "@/lib/recipe-schema";
import {
  isUnsplashDownloadLocation,
  isUnsplashImageUrl,
  isUnsplashPageUrl,
} from "@/lib/unsplash";

export type UnsplashSearchHit = RecipePhoto & {
  id: string;
  thumb: string;
  downloadLocation: string;
};

const UNCONFIGURED =
  "Photo search isn’t set up yet. The site needs the UNSPLASH_ACCESS_KEY secret.";

export function unsplashAccessKey() {
  return process.env.UNSPLASH_ACCESS_KEY || null;
}

export function unsplashUnconfigured() {
  return UNCONFIGURED;
}

export async function searchUnsplashPhotos(query: string) {
  const key = unsplashAccessKey();
  if (!key) throw new UnsplashError(503, UNCONFIGURED);

  const url = new URL("https://api.unsplash.com/search/photos");
  url.searchParams.set("query", query);
  url.searchParams.set("per_page", "12");
  url.searchParams.set("content_filter", "high");

  const response = await unsplashFetch(url, key);
  const body = (await response.json()) as {
    results?: UnsplashPhoto[];
  };

  return (body.results ?? []).flatMap((photo) => {
    const hit = toHit(photo);
    return hit ? [hit] : [];
  });
}

export async function trackUnsplashDownload(downloadLocation: string) {
  const key = unsplashAccessKey();
  if (!key) throw new UnsplashError(503, UNCONFIGURED);
  await unsplashFetch(new URL(downloadLocation), key);
}

export class UnsplashError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type UnsplashPhoto = {
  id: string;
  alt_description: string | null;
  description: string | null;
  urls: { small: string; regular: string };
  links: { html: string; download_location: string };
  user: { name: string; links: { html: string } };
};

function toHit(photo: UnsplashPhoto): UnsplashSearchHit | null {
  const hit = {
    id: photo.id,
    thumb: photo.urls.small,
    url: photo.urls.regular,
    alt:
      photo.alt_description?.trim() ||
      photo.description?.trim() ||
      "Recipe photo",
    photographer: photo.user.name.trim(),
    photographerUrl: photo.user.links.html,
    photoUrl: photo.links.html,
    downloadLocation: photo.links.download_location,
  };
  if (
    !hit.id ||
    !hit.photographer ||
    !isUnsplashImageUrl(hit.thumb) ||
    !isUnsplashImageUrl(hit.url) ||
    !isUnsplashPageUrl(hit.photographerUrl) ||
    !isUnsplashPageUrl(hit.photoUrl) ||
    !isUnsplashDownloadLocation(hit.downloadLocation)
  ) {
    return null;
  }
  return hit;
}

async function unsplashFetch(url: URL, key: string) {
  const response = await fetch(url, {
    headers: {
      Authorization: `Client-ID ${key}`,
      "Accept-Version": "v1",
    },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new UnsplashError(
      502,
      response.status === 401 || response.status === 403
        ? "The Unsplash access key was refused."
        : "Unsplash couldn’t complete that request.",
    );
  }
  return response;
}
