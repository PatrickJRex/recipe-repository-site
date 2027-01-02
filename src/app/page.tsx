import Link from "next/link";
import { Icon } from "@/components/icon";
import { Suspense } from "react";
import { PageHeading } from "@/components/page-heading";
import {
  RecipeBrowser,
  RecipeBrowserView,
} from "@/components/recipe-browser";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import type { RecipeSummary } from "@/lib/recipe-filters";
import { loadRecipes, type LoadedRecipe } from "@/lib/recipes";
import { isRecipeSlug } from "@/lib/slug";

export default async function RecipeListPage() {
  const recipes = (await loadRecipes()).map(summarize);

  return (
    <div data-offline-copy className="flex flex-1 flex-col gap-8">
      <PageHeading
        title="Recipes"
        description="The dishes we like enough to make again, all in one place."
      />
      {recipes.length === 0 ? (
        <NoRecipes />
      ) : (
        <Suspense
          fallback={<RecipeBrowserView recipes={recipes} query="" />}
        >
          <RecipeBrowser recipes={recipes} />
        </Suspense>
      )}
    </div>
  );
}

function summarize(entry: LoadedRecipe): RecipeSummary {
  const { slug, file, title } = entry;
  const href = isRecipeSlug(slug) ? `/recipes/${slug}` : null;
  if (!entry.ok) {
    return { slug, file, title, href, ok: false, problems: entry.problems };
  }

  const { description, course, cuisine, diet, method, tags, favorite, times } =
    entry.recipe;
  return {
    slug,
    file,
    title,
    href,
    ok: true,
    description,
    course,
    cuisine,
    diet,
    method,
    tags,
    favorite,
    totalTime: times.find(({ label }) => /total/i.test(label))?.value,
  };
}

function NoRecipes() {
  return (
    <Empty className="border bg-card py-16">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon="fa-solid fa-book-open" aria-hidden />
        </EmptyMedia>
        <EmptyTitle className="text-lg">No recipes yet</EmptyTitle>
        <EmptyDescription>
          Recipes will show up here once the first one is added.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link href="/editor" className={buttonVariants({ size: "lg" })}>
          <Icon icon="fa-solid fa-plus" data-icon="inline-start" aria-hidden />
          Add a recipe
        </Link>
      </EmptyContent>
    </Empty>
  );
}
