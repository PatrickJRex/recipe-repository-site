"use client";

import { useSearchParams } from "next/navigation";
import { useFavoriteSlugs } from "@/components/favorite-heart";
import { Icon } from "@/components/icon";
import { RecipeSummaryCard } from "@/components/recipe-summary-card";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Toggle } from "@/components/ui/toggle";
import {
  FACETS,
  filterRecipes,
  type RecipeSummary,
} from "@/lib/recipe-filters";
import { titleFromSlug } from "@/lib/slug";

export function RecipeBrowser({ recipes }: { recipes: RecipeSummary[] }) {
  const query = useSearchParams().toString();
  return <RecipeBrowserView recipes={recipes} query={query} />;
}

/** The list for one query string, also used to prerender the unfiltered page. */
export function RecipeBrowserView({
  recipes,
  query,
}: {
  recipes: RecipeSummary[];
  query: string;
}) {
  const params = new URLSearchParams(query);
  const favorites = new Set(useFavoriteSlugs());
  const listed = recipes.map((recipe) =>
    recipe.ok ? { ...recipe, favorite: favorites.has(recipe.slug) } : recipe,
  );
  const matches = filterRecipes(listed, params);
  const valid = listed.filter((recipe) => recipe.ok);
  const favoritesOnly = params.get("favorite") === "1";
  const searching = Boolean(params.get("q")?.trim());
  const filtering =
    favoritesOnly ||
    searching ||
    FACETS.some((facet) => params.get(facet.key));

  // Next.js keeps useSearchParams in step with the history API, so filtering
  // needs no server round trip and survives reload and the back button.
  function show(next: URLSearchParams) {
    const search = next.toString();
    window.history.replaceState(
      null,
      "",
      search ? `?${search}` : window.location.pathname,
    );
  }

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    show(next);
  }

  const clear = () => show(new URLSearchParams());

  return (
    <div className="flex flex-col gap-4">
      <div
        role="group"
        aria-label="Filter recipes"
        className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center"
      >
        {FACETS.map((facet) => {
          const selected = params.get(facet.key) ?? "";
          const options = new Set(valid.flatMap(facet.values));
          if (selected) options.add(selected);
          return (
            <NativeSelect
              key={facet.key}
              aria-label={facet.label}
              value={selected}
              onChange={(event) => setFilter(facet.key, event.target.value)}
              className="w-full rounded-lg bg-card sm:w-40 [&_select]:h-10"
            >
              <NativeSelectOption value="">{facet.any}</NativeSelectOption>
              {[...options].sort().map((option) => (
                <NativeSelectOption key={option} value={option}>
                  {titleFromSlug(option)}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          );
        })}
        <Toggle
          variant="outline"
          pressed={favoritesOnly}
          onPressedChange={(pressed) =>
            setFilter("favorite", pressed ? "1" : "")
          }
          className="h-10 bg-card aria-pressed:border-primary aria-pressed:text-primary"
        >
          <Icon
            icon={favoritesOnly ? "fa-solid fa-heart" : "fa-regular fa-heart"}
            data-icon="inline-start"
            aria-hidden
          />
          Favorites
        </Toggle>
      </div>

      <div className="flex min-h-9 items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {filtering
            ? `${matches.length} of ${recipes.length} ${plural(recipes.length)}`
            : `${recipes.length} ${plural(recipes.length)}`}
        </p>
        {filtering && matches.length > 0 && (
          <Button variant="ghost" size="lg" onClick={clear}>
            Clear filters
          </Button>
        )}
      </div>

      {matches.length === 0 ? (
        <NoMatches
          noFavorites={favoritesOnly && !valid.some((r) => r.favorite)}
          onClear={clear}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {matches.map((recipe) => (
            <li key={recipe.file}>
              <RecipeSummaryCard recipe={recipe} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function plural(count: number) {
  return count === 1 ? "recipe" : "recipes";
}

function NoMatches({
  noFavorites,
  onClear,
}: {
  noFavorites: boolean;
  onClear: () => void;
}) {
  return (
    <Empty className="border bg-card py-16">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon="fa-solid fa-magnifying-glass-minus" aria-hidden />
        </EmptyMedia>
        <EmptyTitle className="text-lg">
          {noFavorites ? "No favorites yet" : "No recipes match these filters"}
        </EmptyTitle>
        <EmptyDescription>
          {noFavorites
            ? "Nothing is marked as a favorite so far. Show all recipes to keep browsing."
            : "Try removing a filter or two, or start again with every recipe."}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="lg" onClick={onClear}>
          Clear filters
        </Button>
      </EmptyContent>
    </Empty>
  );
}
