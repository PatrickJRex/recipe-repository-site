import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import { readRecipeFiles } from "@/lib/github";
import { validateRecipe, type Recipe } from "@/lib/recipe-schema";
import { isRecipeSlug, titleFromSlug } from "@/lib/slug";

export const RECIPES_TAG = "recipes";

const RECIPE_DIR = path.join(process.cwd(), "content", "recipes");

export type LoadedRecipe = { slug: string; file: string; title: string } & (
  | { ok: true; recipe: Recipe }
  | { ok: false; problems: string[] }
);

export async function loadRecipes(): Promise<LoadedRecipe[]> {
  // `next dev` without a token rereads the local files on every request.
  const local =
    process.env.NODE_ENV === "development" && !process.env.GITHUB_TOKEN;
  const files = local ? readLocalFiles() : await readCurrentFiles();

  return files
    .map(({ fileName, text }) => parseRecipeFile(fileName, text))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export async function loadRecipe(slug: string): Promise<LoadedRecipe | null> {
  const recipes = await loadRecipes();
  return recipes.find((recipe) => recipe.slug === slug) ?? null;
}

// Reads from GitHub once a token is set, so saved recipes appear without a new
// deploy. Caching also lets a page prerendered without the token pick it up.
async function readCurrentFiles() {
  "use cache";
  cacheLife("minutes");
  cacheTag(RECIPES_TAG);

  const token = process.env.GITHUB_TOKEN;
  if (!token) return readLocalFiles();

  try {
    return await readRecipeFiles(token);
  } catch (error) {
    console.error("Showing the deployed recipes instead.", error);
    return readLocalFiles();
  }
}

function readLocalFiles() {
  let names: string[];
  try {
    names = readdirSync(RECIPE_DIR);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }

  return names
    .filter((name) => name.endsWith(".json"))
    .map((fileName) => ({
      fileName,
      text: readFileSync(path.join(RECIPE_DIR, fileName), "utf8"),
    }));
}

export function parseRecipeFile(fileName: string, text: string): LoadedRecipe {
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
    data = JSON.parse(text);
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
