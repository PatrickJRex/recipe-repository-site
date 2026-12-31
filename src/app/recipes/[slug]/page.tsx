import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackToRecipes } from "@/components/back-to-recipes";
import { PageHeading } from "@/components/page-heading";
import { RecipeProblems } from "@/components/recipe-problems";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Recipe } from "@/lib/recipe-schema";
import { loadRecipe } from "@/lib/recipes";
import { isRecipeSlug, titleFromSlug } from "@/lib/slug";

export const metadata: Metadata = {
  title: "Recipe",
};

export default function RecipePage({ params }: PageProps<"/recipes/[slug]">) {
  return (
    <div className="flex flex-col gap-6">
      <BackToRecipes />
      <Suspense fallback={<RecipeSkeleton />}>
        {params.then(({ slug }) => (
          <RecipeFile slug={slug} />
        ))}
      </Suspense>
    </div>
  );
}

function RecipeFile({ slug }: { slug: string }) {
  if (!isRecipeSlug(slug)) notFound();
  const entry = loadRecipe(slug);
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

  return <RecipeDetails recipe={entry.recipe} />;
}

function RecipeDetails({ recipe }: { recipe: Recipe }) {
  return (
    <article className="flex flex-col gap-6">
      <PageHeading title={recipe.title} description={recipe.description} />

      <dl className="flex flex-wrap gap-x-8 gap-y-3 border-y py-4">
        {[{ label: "Yield", value: recipe.yield }, ...recipe.times].map(
          (time, index) => (
            <div key={index}>
              <dt className="text-xs tracking-wide text-muted-foreground uppercase">
                {time.label}
              </dt>
              <dd className="font-medium">{time.value}</dd>
            </div>
          ),
        )}
      </dl>

      <RecipeSection title="Ingredients">
        <ul className="list-disc space-y-1.5 pl-5">
          {recipe.ingredients.map((ingredient) => (
            <li key={ingredient.id}>
              <span className="font-medium">{ingredient.quantity}</span>{" "}
              {ingredient.item}
              {ingredient.preparation && (
                <span className="text-muted-foreground">
                  {" "}
                  ({ingredient.preparation})
                </span>
              )}
              {ingredient.optional && (
                <span className="text-muted-foreground"> (optional)</span>
              )}
            </li>
          ))}
        </ul>
      </RecipeSection>

      <RecipeSection title="Steps">
        <ol className="list-decimal space-y-4 pl-5">
          {recipe.instructions.map((step, index) => (
            <li key={index}>
              <h3 className="font-medium">{step.name}</h3>
              <p className="mt-1 whitespace-pre-line">{step.text}</p>
            </li>
          ))}
        </ol>
      </RecipeSection>

      {recipe.pairsWith.length > 0 && (
        <RecipeSection title="Goes well with">
          <ul className="space-y-1">
            {recipe.pairsWith.map((slug) => (
              <li key={slug}>
                <PairedRecipe slug={slug} />
              </li>
            ))}
          </ul>
        </RecipeSection>
      )}
    </article>
  );
}

function PairedRecipe({ slug }: { slug: string }) {
  const paired = loadRecipe(slug);
  if (!paired) return titleFromSlug(slug);

  return (
    <Link href={`/recipes/${slug}`} className="underline underline-offset-4">
      {paired.title}
    </Link>
  );
}

function RecipeSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-lg font-semibold">{title}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function RecipeSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status">
      <span className="sr-only">Loading recipe</span>
      <div className="space-y-3">
        <Skeleton className="h-10 w-2/3 max-w-sm" />
        <Skeleton className="h-5 w-full max-w-xl" />
      </div>
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}
