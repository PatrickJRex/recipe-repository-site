import { PencilLine } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackToRecipes } from "@/components/back-to-recipes";
import { RecipeProblems } from "@/components/recipe-problems";
import { RecipeSheet } from "@/components/recipe-sheet";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { loadRecipe } from "@/lib/recipes";
import { isRecipeSlug } from "@/lib/slug";

export const metadata: Metadata = {
  title: "Recipe",
};

export default function RecipePage({ params }: PageProps<"/recipes/[slug]">) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 print:block print:max-w-none">
      <BackToRecipes />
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
      <article className="flex flex-col gap-6">
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {entry.title}
        </h1>
        <RecipeProblems file={entry.file} problems={entry.problems} />
      </article>
    );
  }

  return (
    <>
      <RecipeSheet recipe={entry.recipe} />
      <Link
        href={`/editor/${slug}`}
        className={buttonVariants({
          variant: "outline",
          size: "lg",
          className: "self-end print:hidden",
        })}
      >
        <PencilLine data-icon="inline-start" aria-hidden />
        Edit recipe
      </Link>
    </>
  );
}

function RecipeSkeleton() {
  return (
    <div className="flex flex-col gap-4" role="status">
      <span className="sr-only">Loading recipe</span>
      <div className="space-y-3">
        <Skeleton className="h-10 w-2/3 max-w-sm" />
        <Skeleton className="h-5 w-full max-w-xl" />
      </div>
      <Skeleton className="h-16 w-full rounded-lg" />
      <Skeleton className="h-96 w-full rounded-lg" />
    </div>
  );
}
