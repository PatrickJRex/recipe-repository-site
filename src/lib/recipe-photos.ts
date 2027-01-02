import type { Recipe, RecipePhoto } from "@/lib/recipe-schema";

/** Photos taken from the recipe page design, keyed by slug. */
export const RECIPE_PHOTOS: Record<string, string> = {
  "apple-pie-boilo": "/recipe-design/apple-pie-boilo.jpg",
};

export function recipeHero(recipe: Recipe): {
  src: string;
  alt: string;
  unsplash?: RecipePhoto;
} | null {
  if (recipe.photo) {
    return {
      src: recipe.photo.url,
      alt: recipe.photo.alt,
      unsplash: recipe.photo,
    };
  }
  const src = RECIPE_PHOTOS[recipe.slug];
  return src ? { src, alt: recipe.title } : null;
}
