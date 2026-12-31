import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { validateRecipe, type Recipe } from "@/lib/recipe-schema";
import { isRecipeSlug, titleFromSlug } from "@/lib/slug";

const RECIPE_DIR = path.join(process.cwd(), "content", "recipes");

export type LoadedRecipe = { slug: string; file: string; title: string } & (
  | { ok: true; recipe: Recipe }
  | { ok: false; problems: string[] }
);

// Synchronous reads let Next prerender these pages, and `next dev` rereads the
// files on every request.
export function loadRecipes(): LoadedRecipe[] {
  return recipeFileNames()
    .map(loadFile)
    .sort((a, b) => a.title.localeCompare(b.title));
}

export function loadRecipe(slug: string): LoadedRecipe | null {
  const fileName = `${slug}.json`;
  return recipeFileNames().includes(fileName) ? loadFile(fileName) : null;
}

function recipeFileNames() {
  try {
    return readdirSync(RECIPE_DIR).filter((name) => name.endsWith(".json"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

function loadFile(fileName: string): LoadedRecipe {
  const slug = fileName.slice(0, -".json".length);
  const file = `content/recipes/${fileName}`;
  const broken = (problems: string[], title = titleFromSlug(slug)) => ({
    ok: false as const,
    slug,
    file,
    title,
    problems,
  });

  let data: unknown;
  try {
    data = JSON.parse(readFileSync(path.join(RECIPE_DIR, fileName), "utf8"));
  } catch (error) {
    return broken([
      `The file could not be read as JSON. ${(error as Error).message}`,
    ]);
  }

  const result = validateRecipe(data);
  const problems = result.ok ? [] : [...result.problems];
  const claimed = (data as { slug?: unknown; title?: unknown } | null) ?? {};

  if (!isRecipeSlug(slug)) {
    problems.push(
      "The file name must use only lowercase letters, numbers, and hyphens.",
    );
  } else if (typeof claimed.slug === "string" && claimed.slug !== slug) {
    problems.push(`slug is "${claimed.slug}" but must match the file name.`);
  }

  if (result.ok && problems.length === 0) {
    const { recipe } = result;
    return { ok: true, slug, file, title: recipe.title, recipe };
  }

  return broken(
    problems,
    typeof claimed.title === "string" && claimed.title.trim()
      ? claimed.title
      : undefined,
  );
}
