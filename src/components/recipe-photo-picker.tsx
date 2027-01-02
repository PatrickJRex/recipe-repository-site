"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { CONTROL, Field } from "@/components/form-parts";
import { PhotoCredit } from "@/components/photo-credit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PIXABAY_HOME } from "@/lib/pixabay";
import type { RecipePhoto } from "@/lib/recipe-schema";

type SearchHit = {
  id: string;
  thumb: string;
  alt: string;
  photographer: string;
  photographerUrl: string;
  photoUrl: string;
};

export function RecipePhotoPicker({
  photo,
  suggestion,
  onChange,
}: {
  photo: RecipePhoto | null;
  suggestion: string;
  onChange: (photo: RecipePhoto | null) => void;
}) {
  const uploadRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState<string | null>(null);
  const searchText = query ?? suggestion;
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [hits, setHits] = useState<SearchHit[] | null>(null);

  async function search() {
    const q = searchText.trim();
    if (!q || searching || saving) return;
    setSearching(true);
    setError("");

    let response: Response;
    try {
      response = await fetch(`/api/pixabay?q=${encodeURIComponent(q)}`);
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

  async function choose(hit: SearchHit) {
    if (saving) return;
    setSaving(true);
    setError("");

    let response: Response;
    try {
      response = await fetch("/api/pixabay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: hit.id,
          alt: suggestion.trim() || hit.alt,
        }),
      });
    } catch {
      setError("The site couldn’t be reached. Check your connection and try again.");
      setSaving(false);
      return;
    }

    const body = (await response.json().catch(() => null)) as
      | { photo?: RecipePhoto; error?: string }
      | null;
    if (!response.ok || !body?.photo) {
      setError(body?.error ?? `The server failed (${response.status}).`);
      setSaving(false);
      return;
    }

    onChange(body.photo);
    setSaving(false);
  }

  async function upload(file: File | undefined) {
    if (!file || saving) return;
    setSaving(true);
    setError("");

    const form = new FormData();
    form.set("photo", file);
    form.set("alt", suggestion.trim() || "Recipe photo");

    let response: Response;
    try {
      response = await fetch("/api/photos", { method: "POST", body: form });
    } catch {
      setError("The site couldn’t be reached. Check your connection and try again.");
      setSaving(false);
      return;
    }

    const body = (await response.json().catch(() => null)) as
      | { photo?: RecipePhoto; error?: string }
      | null;
    if (!response.ok || !body?.photo) {
      setError(body?.error ?? `The server failed (${response.status}).`);
      setSaving(false);
      return;
    }

    onChange(body.photo);
    setSaving(false);
    if (uploadRef.current) uploadRef.current.value = "";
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
          label="Search Pixabay"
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
          disabled={!searchText.trim() || searching || saving}
          onClick={() => void search()}
        >
          {searching ? "Searching…" : "Search"}
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <Field
          label="Upload a photo"
          hint="JPEG, PNG, or WebP, up to 8 MB."
        >
          {(id) => (
            <Input
              ref={uploadRef}
              id={id}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className={CONTROL}
              disabled={saving}
              onChange={(event) => void upload(event.target.files?.[0])}
            />
          )}
        </Field>
      </div>

      {saving && (
        <p className="text-sm text-muted-foreground">Saving photo…</p>
      )}

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      {hits && hits.length === 0 && !error && (
        <p className="text-sm text-muted-foreground">No photos matched that search.</p>
      )}

      {hits && hits.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            Photos from{" "}
            <a
              href={PIXABAY_HOME}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
            >
              Pixabay
            </a>
          </p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {hits.map((hit) => (
              <li key={hit.id}>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void choose(hit)}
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
        </div>
      )}
    </div>
  );
}
