import { revalidateTag } from "next/cache";
import { readSameSiteJson, refusal } from "@/lib/api-request";
import { editorSecrets, NOT_CONFIGURED } from "@/lib/editor-config";
import { GitHubError, writeRecipeFile } from "@/lib/github";
import { validateRecipe } from "@/lib/recipe-schema";
import { RECIPES_TAG } from "@/lib/recipes";
import { hasSession } from "@/lib/session";

/** Creates a recipe file, or updates it when `sha` names the current version. */
export async function POST(request: Request) {
  const read = await readSameSiteJson(request);
  if ("refused" in read) return read.refused;

  const secrets = editorSecrets();
  if (!secrets) return refusal(503, NOT_CONFIGURED);
  if (!(await hasSession())) {
    return refusal(401, "You’re signed out. Enter the password again.");
  }

  const { recipe: data, sha } = read.body;
  if (sha !== undefined && typeof sha !== "string") {
    return refusal(400, "sha must be a string.");
  }
  const result = validateRecipe(data);
  if (!result.ok) {
    return refusal(422, "The recipe has problems.", result.problems);
  }
  const { recipe } = result;

  try {
    const saved = await writeRecipeFile(secrets.token, {
      fileName: `${recipe.slug}.json`,
      text: `${JSON.stringify(recipe, null, 2)}\n`,
      sha,
      message: `${sha ? "Update" : "Add"} ${recipe.title}`,
    });
    revalidateTag(RECIPES_TAG, { expire: 0 });
    return Response.json({ slug: recipe.slug, sha: saved.sha });
  } catch (error) {
    if (!(error instanceof GitHubError)) throw error;
    const status = [409, 422].includes(error.status) ? error.status : 502;
    return refusal(status, error.message);
  }
}
