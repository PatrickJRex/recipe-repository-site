"use client";

import Link from "next/link";
import { Icon } from "@/components/icon";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import {
  AddRow,
  CONTROL,
  Field,
  PRESSABLE,
  RowActions,
  Section,
} from "@/components/form-parts";
import { IngredientRows } from "@/components/ingredient-rows";
import { StepRows } from "@/components/step-rows";
import { UnsplashPhotoPicker } from "@/components/unsplash-photo-picker";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { postJson, type PostResult } from "@/lib/post-json";
import {
  blankTime,
  draftFromRecipe,
  emptyDraft,
  missingFields,
  recipeFromDraft,
  slugify,
  type RecipeDraft,
} from "@/lib/recipe-draft";
import type { Recipe } from "@/lib/recipe-schema";
import { titleFromSlug } from "@/lib/slug";

const COURSES = [
  "breakfast",
  "lunch",
  "dinner",
  "side",
  "snack",
  "dessert",
  "drink",
];

type Failure = Extract<PostResult, { ok: false }>;

/** Edits `existing` when given, and otherwise adds a new recipe. */
export function RecipeForm({
  existing,
}: {
  existing?: { recipe: Recipe; sha: string };
}) {
  const [draft, setDraft] = useState(() =>
    existing ? draftFromRecipe(existing.recipe) : emptyDraft(),
  );
  // A new recipe's address follows its title until someone types their own.
  const [ownAddress, setOwnAddress] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const online = useOnline();
  const missing = missingFields(draft);

  function set<Key extends keyof RecipeDraft>(
    key: Key,
    value: RecipeDraft[Key],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  const text = (key: TextKey) => ({
    value: draft[key],
    onChange: (event: { target: { value: string } }) =>
      set(key, event.target.value),
  });

  const courses = new Set([...COURSES, draft.course].filter(Boolean));

  async function save(event: FormEvent) {
    event.preventDefault();
    if (missing.length > 0 || saving) return;
    setSaving(true);
    setFailure(null);

    const recipe = recipeFromDraft(draft);
    const result = await postJson("/api/recipes", {
      recipe,
      sha: existing?.sha,
    });
    if (result.ok) {
      // A full load, so neither a cached page nor this form's preserved state
      // outlives the save.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(`/recipes/${recipe.slug}`);
      return;
    }
    setFailure(result);
    setSaving(false);
  }

  return (
    <form
      onSubmit={save}
      // Enter in a text box shouldn't publish a half-checked recipe.
      onKeyDown={(event) => {
        if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
          event.preventDefault();
        }
      }}
      className="flex flex-col gap-4"
      noValidate
    >
      <Section title="About">
        <Field label="Title">
          {(id) => (
            <Input
              id={id}
              className={CONTROL}
              value={draft.title}
              onChange={(event) => {
                const title = event.target.value;
                setDraft((current) => ({
                  ...current,
                  title,
                  slug:
                    existing || ownAddress ? current.slug : slugify(title),
                }));
              }}
              required
            />
          )}
        </Field>
        <Field
          label="Address"
          hint={
            existing
              ? "The address of a saved recipe can’t change."
              : `Saved as content/recipes/${draft.slug || "…"}.json. Use lowercase letters, numbers, and hyphens.`
          }
        >
          {(id) => (
            <Input
              id={id}
              className={CONTROL}
              value={draft.slug}
              readOnly={Boolean(existing)}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              onChange={(event) => {
                setOwnAddress(event.target.value !== "");
                set(
                  "slug",
                  event.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                );
              }}
              required
            />
          )}
        </Field>
        <Field label="Description">
          {(id) => (
            <Textarea
              id={id}
              className="bg-card"
              {...text("description")}
              required
            />
          )}
        </Field>
        <Toggle
          type="button"
          variant="outline"
          pressed={draft.favorite}
          onPressedChange={(pressed) => set("favorite", pressed)}
          className={`h-10 self-start ${PRESSABLE}`}
        >
          <Icon
            icon={draft.favorite ? "fa-solid fa-heart" : "fa-regular fa-heart"}
            data-icon="inline-start"
            aria-hidden
          />
          Favorite
        </Toggle>
      </Section>

      <Section
        title="Photo"
        description="Search Unsplash and choose a photo for the recipe page."
      >
        <UnsplashPhotoPicker
          photo={draft.photo}
          suggestion={draft.title}
          onChange={(photo) => set("photo", photo)}
        />
      </Section>

      <Section title="Catalog" description="Used to filter the recipe list.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Course">
            {(id) => (
              <NativeSelect
                id={id}
                className="w-full rounded-lg bg-card [&_select]:h-10"
                {...text("course")}
                required
              >
                <NativeSelectOption value="">Choose a course</NativeSelectOption>
                {[...courses].map((course) => (
                  <NativeSelectOption key={course} value={course}>
                    {titleFromSlug(course)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            )}
          </Field>
          <Field label="Cuisine">
            {(id) => (
              <Input
                id={id}
                className={CONTROL}
                placeholder="Indian"
                {...text("cuisine")}
                required
              />
            )}
          </Field>
          <Field label="Diet" hint="Optional. Separate with commas.">
            {(id) => (
              <Input
                id={id}
                className={CONTROL}
                placeholder="vegetarian, high-protein"
                {...text("diet")}
              />
            )}
          </Field>
          <Field label="Method" hint="Optional. Separate with commas.">
            {(id) => (
              <Input
                id={id}
                className={CONTROL}
                placeholder="instant-pot"
                {...text("method")}
              />
            )}
          </Field>
          <Field label="Tags" hint="Optional. Separate with commas.">
            {(id) => (
              <Input
                id={id}
                className={CONTROL}
                placeholder="weeknight, meal-prep"
                {...text("tags")}
              />
            )}
          </Field>
          <Field
            label="Goes well with"
            hint="Optional. Recipe names, separated with commas."
          >
            {(id) => (
              <Input
                id={id}
                className={CONTROL}
                placeholder="Cucumber Raita, Garlic Naan"
                {...text("pairsWith")}
              />
            )}
          </Field>
        </div>
      </Section>

      <Section title="Yield and times">
        <Field label="Yield" className="sm:max-w-64">
          {(id) => (
            <Input
              id={id}
              className={CONTROL}
              placeholder="6 Servings"
              {...text("yield")}
              required
            />
          )}
        </Field>
        <ul className="flex flex-col gap-3">
          {draft.times.map((time, index) => {
            const change = (patch: Partial<typeof time>) =>
              set(
                "times",
                draft.times.map((t) =>
                  t.key === time.key ? { ...t, ...patch } : t,
                ),
              );
            return (
              <li key={time.key} className="flex items-end gap-2">
                <Field label={`Time ${index + 1} label`} className="flex-1">
                  {(id) => (
                    <Input
                      id={id}
                      className={CONTROL}
                      placeholder="Prep Time"
                      value={time.label}
                      onChange={(e) => change({ label: e.target.value })}
                    />
                  )}
                </Field>
                <Field label="Value" className="flex-1">
                  {(id) => (
                    <Input
                      id={id}
                      className={CONTROL}
                      placeholder="10 min"
                      value={time.value}
                      onChange={(e) => change({ value: e.target.value })}
                    />
                  )}
                </Field>
                <RowActions
                  name={`time ${index + 1}`}
                  index={index}
                  count={draft.times.length}
                  onRemove={() =>
                    set(
                      "times",
                      draft.times.filter((t) => t.key !== time.key),
                    )
                  }
                />
              </li>
            );
          })}
        </ul>
        <AddRow onClick={() => set("times", [...draft.times, blankTime()])}>
          Add time
        </AddRow>
      </Section>

      <IngredientRows draft={draft} setDraft={setDraft} />
      <StepRows draft={draft} setDraft={setDraft} />

      {!online && (
        <Alert>
          <Icon icon="fa-solid fa-link-slash" aria-hidden />
          <AlertTitle>You’re offline</AlertTitle>
          <AlertDescription>
            Saving needs a connection. Keep this page open and save when you’re
            back online.
          </AlertDescription>
        </Alert>
      )}
      {failure && <SaveFailure failure={failure} />}

      <div className="flex flex-col gap-3 sm:flex-row-reverse sm:items-center sm:justify-between">
        <Button
          type="submit"
          size="lg"
          className="h-11 px-6"
          disabled={missing.length > 0 || saving || !online}
        >
          {saving ? "Saving…" : existing ? "Save changes" : "Save recipe"}
        </Button>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {missing.length > 0
            ? `Still needed: ${missing.join(", ")}.`
            : "Ready to save."}
        </p>
      </div>
    </form>
  );
}

type TextKey = {
  [Key in keyof RecipeDraft]: RecipeDraft[Key] extends string ? Key : never;
}[keyof RecipeDraft];

function SaveFailure({ failure }: { failure: Failure }) {
  return (
    <Alert variant="destructive">
      <Icon icon="fa-solid fa-triangle-exclamation" aria-hidden />
      <AlertTitle>The recipe wasn’t saved</AlertTitle>
      <AlertDescription>
        <p>{failure.error}</p>
        {failure.problems.length > 0 && (
          <ul className="list-disc pl-4">
            {failure.problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        )}
        {failure.status === 401 && (
          <p>
            <Link href="/editor" target="_blank">
              Enter the password in a new tab
            </Link>
            , then save again here. Your changes stay on this page.
          </p>
        )}
      </AlertDescription>
    </Alert>
  );
}

function useOnline() {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener("online", onChange);
      window.addEventListener("offline", onChange);
      return () => {
        window.removeEventListener("online", onChange);
        window.removeEventListener("offline", onChange);
      };
    },
    () => navigator.onLine,
    () => true,
  );
}
