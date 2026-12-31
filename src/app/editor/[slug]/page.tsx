import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackToRecipes } from "@/components/back-to-recipes";
import { EditorGate, EditorSkeleton } from "@/components/editor-gate";
import { EditorLoadFailed } from "@/components/editor-unavailable";
import { PageHeading } from "@/components/page-heading";
import { RecipeForm } from "@/components/recipe-form";
import { RecipeProblems } from "@/components/recipe-problems";
import { branch, repository } from "@/lib/editor-config";
import { GitHubError, readRecipeFile } from "@/lib/github";
import { loadRecipe, parseRecipeFile } from "@/lib/recipes";
import { isRecipeSlug, titleFromSlug } from "@/lib/slug";

export const metadata: Metadata = {
  title: "Edit recipe",
};

export default function EditRecipePage({
  params,
}: PageProps<"/editor/[slug]">) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <BackToRecipes />
      <Suspense fallback={<EditorSkeleton />}>
        {params.then(({ slug }) => (
          <EditRecipe slug={slug} />
        ))}
      </Suspense>
    </div>
  );
}

function EditRecipe({ slug }: { slug: string }) {
  if (!isRecipeSlug(slug)) notFound();

  return (
    <>
      <PageHeading
        title={`Edit ${titleFromSlug(slug)}`}
        description="Change the ingredients or steps for this recipe."
      />
      <EditorGate>
        {({ token }) => <SavedRecipe slug={slug} token={token} />}
      </EditorGate>
    </>
  );
}

async function SavedRecipe({ slug, token }: { slug: string; token: string }) {
  let file;
  try {
    file = await readRecipeFile(token, `${slug}.json`);
  } catch (error) {
    if (!(error instanceof GitHubError)) throw error;
    return <EditorLoadFailed reason={error.message} />;
  }

  if (!file) {
    if (!(await loadRecipe(slug))) notFound();
    return (
      <EditorLoadFailed
        reason={`GitHub has no content/recipes/${slug}.json on branch ${branch} of ${repository}, or the token can’t see that repository.`}
      />
    );
  }

  const entry = parseRecipeFile(`${slug}.json`, file.text);
  return entry.ok ? (
    <RecipeForm
      key={file.sha}
      existing={{ recipe: entry.recipe, sha: file.sha }}
    />
  ) : (
    <RecipeProblems file={entry.file} problems={entry.problems} />
  );
}
