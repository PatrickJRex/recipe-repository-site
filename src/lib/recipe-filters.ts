export type RecipeSummary = {
  slug: string;
  file: string;
  title: string;
  /** Null when the file name can't be used as an address. */
  href: string | null;
} & (
  | {
      ok: true;
      description: string;
      course: string;
      cuisine: string;
      diet: string[];
      method: string[];
      tags: string[];
      favorite: boolean;
      totalTime?: string;
    }
  | { ok: false; problems: string[] }
);

export type ValidSummary = Extract<RecipeSummary, { ok: true }>;

export const FACETS = [
  {
    key: "course",
    label: "Course",
    any: "Any course",
    values: (recipe: ValidSummary) => [recipe.course],
  },
  {
    key: "cuisine",
    label: "Cuisine",
    any: "Any cuisine",
    values: (recipe: ValidSummary) => [recipe.cuisine],
  },
  {
    key: "diet",
    label: "Diet",
    any: "Any diet",
    values: (recipe: ValidSummary) => recipe.diet,
  },
  {
    key: "method",
    label: "Method",
    any: "Any method",
    values: (recipe: ValidSummary) => recipe.method,
  },
  {
    key: "tag",
    label: "Tag",
    any: "Any tag",
    values: (recipe: ValidSummary) => recipe.tags,
  },
] as const;

/**
 * Keeps the recipes that satisfy every filter in the query. A broken file has
 * no catalog fields to match, so it only shows while nothing is filtered.
 */
export function filterRecipes(
  recipes: RecipeSummary[],
  query: URLSearchParams,
) {
  const chosen = FACETS.filter((facet) => query.get(facet.key));
  const favoritesOnly = query.get("favorite") === "1";
  const needle = query.get("q")?.trim().toLowerCase() ?? "";
  if (chosen.length === 0 && !favoritesOnly && !needle) return recipes;

  return recipes.filter(
    (recipe) =>
      recipe.ok &&
      (!favoritesOnly || recipe.favorite) &&
      chosen.every((facet) =>
        facet.values(recipe).includes(query.get(facet.key)!),
      ) &&
      (!needle ||
        recipe.title.toLowerCase().includes(needle) ||
        recipe.description.toLowerCase().includes(needle)),
  );
}
