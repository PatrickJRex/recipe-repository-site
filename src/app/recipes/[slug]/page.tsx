import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RecipeProblems } from "@/components/recipe-problems";
import { RecipeSheet } from "@/components/recipe-sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { loadRecipe } from "@/lib/recipes";
import { isRecipeSlug } from "@/lib/slug";

export const metadata: Metadata = {
  title: "Recipe",
};

export default function RecipePage({ params }: PageProps<"/recipes/[slug]">) {
  return (
    <div className="relative left-1/2 w-screen max-w-[100vw] -translate-x-1/2 -mt-8 -mb-8 sm:-mt-12 sm:-mb-12 print:static print:mt-0 print:mb-0 print:w-full print:max-w-none print:translate-x-0">
      <Suspense fallback={<RecipeSkeleton />}>
        {params.then(({ slug }) => (
          <RecipeFile slug={slug} />
        ))}
      </Suspense>
    </div>
  );
}

async function RecipeFile({ slug }: { slug: string }) {
  if (!isRecipeSlug(slug)) notFound();
  const entry = await loadRecipe(slug);
  if (!entry) notFound();

  if (!entry.ok) {
    return (
      <article className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {entry.title}
        </h1>
        <RecipeProblems file={entry.file} problems={entry.problems} />
      </article>
    );
  }

  return <RecipeSheet recipe={entry.recipe} />;
}

function RecipeSkeleton() {
  return (
    <div className="flex flex-col" role="status">
      <span className="sr-only">Loading recipe</span>
      <Skeleton className="h-[28rem] w-full rounded-none lg:h-[720px]" />
      <Skeleton className="h-[72px] w-full rounded-none" />
      <div className="grid gap-8 p-8 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Skeleton className="h-64 w-full rounded-lg" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    </div>
  );
}
