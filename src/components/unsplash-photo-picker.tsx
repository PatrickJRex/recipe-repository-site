"use client";

import Image from "next/image";
import { useState } from "react";
import { CONTROL, Field } from "@/components/form-parts";
import { PhotoCredit } from "@/components/photo-credit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { postJson } from "@/lib/post-json";
import type { RecipePhoto } from "@/lib/recipe-schema";

type SearchHit = RecipePhoto & {
  id: string;
  thumb: string;
  downloadLocation: string;
};

export function UnsplashPhotoPicker({
  photo,
  suggestion,
  onChange,
}: {
  photo: RecipePhoto | null;
  suggestion: string;
  onChange: (photo: RecipePhoto | null) => void;
}) {
  const [query, setQuery] = useState<string | null>(null);
  const searchText = query ?? suggestion;
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [hits, setHits] = useState<SearchHit[] | null>(null);

  async function search() {
    const q = searchText.trim();
    if (!q || searching) return;
    setSearching(true);
    setError("");

    let response: Response;
    try {
      response = await fetch(`/api/unsplash?q=${encodeURIComponent(q)}`);
    } catch {
      setError("The site couldn’t be reached. Check your connection and try again.");
      setSearching(false);
      return;
    }

    const body = (await response.json().catch(() => null)) as
      | { photos?: SearchHit[]; error?: string }
      | null;
    if (!response.ok) {
      setHits(null);
      setError(body?.error ?? `The server failed (${response.status}).`);
      setSearching(false);
      return;
    }

    setHits(body?.photos ?? []);
    setSearching(false);
  }

  function choose(hit: SearchHit) {
    onChange({
      url: hit.url,
      alt: hit.alt,
      photographer: hit.photographer,
      photographerUrl: hit.photographerUrl,
      photoUrl: hit.photoUrl,
    });
    // Unsplash asks apps to record a photo when someone chooses it.
    void postJson("/api/unsplash", { downloadLocation: hit.downloadLocation });
  }

  return (
    <div className="flex flex-col gap-4">
      {photo && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted sm:w-56">
            <Image
              src={photo.url}
              alt={photo.alt}
              fill
              unoptimized
              sizes="224px"
              className="object-cover"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <PhotoCredit photo={photo} />
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-10 self-start"
              onClick={() => onChange(null)}
            >
              Remove photo
            </Button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Field
          label="Search Unsplash"
          hint="Optional. Search by dish, ingredient, or mood."
          className="flex-1"
        >
          {(id) => (
            <Input
              id={id}
              className={CONTROL}
              value={searchText}
              placeholder="apple pie"
              onChange={(event) => setQuery(event.target.value)}
            />
          )}
        </Field>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-10"
          disabled={!searchText.trim() || searching}
          onClick={() => void search()}
        >
          {searching ? "Searching…" : "Search"}
        </Button>
      </div>

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      {hits && hits.length === 0 && !error && (
        <p className="text-sm text-muted-foreground">No photos matched that search.</p>
      )}

      {hits && hits.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {hits.map((hit) => (
            <li key={hit.id}>
              <button
                type="button"
                onClick={() => choose(hit)}
                className="flex w-full flex-col gap-1.5 text-left"
              >
                <span className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted ring-offset-background focus-visible:ring-3 focus-visible:ring-ring/50">
                  <Image
                    src={hit.thumb}
                    alt={hit.alt}
                    fill
                    unoptimized
                    sizes="(min-width: 640px) 33vw, 50vw"
                    className="object-cover"
                  />
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {hit.photographer}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
