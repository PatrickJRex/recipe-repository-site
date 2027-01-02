import { SiteNav } from "@/components/site-nav";
import { FACETS, type ValidSummary } from "@/lib/recipe-filters";
import { loadRecipes } from "@/lib/recipes";

export async function SiteHeader() {
  const recipes = (await loadRecipes()).flatMap((entry) =>
    entry.ok
      ? [
          {
            slug: entry.slug,
            file: entry.file,
            title: entry.title,
            href: `/recipes/${entry.slug}`,
            ok: true as const,
            description: entry.recipe.description,
            course: entry.recipe.course,
            cuisine: entry.recipe.cuisine,
            diet: entry.recipe.diet,
            method: entry.recipe.method,
            tags: entry.recipe.tags,
            favorite: entry.recipe.favorite,
          } satisfies ValidSummary,
        ]
      : [],
  );

  const filters = FACETS.map((facet) => {
    const values = new Set<string>();
    for (const recipe of recipes) {
      for (const value of facet.values(recipe)) values.add(value);
    }
    return {
      key: facet.key,
      label: facet.label,
      options: [...values].sort(),
    };
  });

  return <SiteNav filters={filters} />;
}
