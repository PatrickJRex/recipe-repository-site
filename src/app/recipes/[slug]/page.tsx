import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackToRecipes } from "@/components/back-to-recipes";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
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
          <Recipe slug={slug} />
        ))}
      </Suspense>
    </div>
  );
}

function Recipe({ slug }: { slug: string }) {
  if (!isRecipeSlug(slug)) notFound();

  return (
    <article className="flex flex-col gap-6">
      <PageHeading
        title={titleFromSlug(slug)}
        description="This recipe hasn’t been written down yet."
      />
      <RecipeSection title="Times">
        Prep and cook times will appear here.
      </RecipeSection>
      <RecipeSection title="Preparation">
        Ingredients and steps will appear here.
      </RecipeSection>
      <RecipeSection title="Goes well with">
        Recipes to serve alongside this one will appear here.
      </RecipeSection>
    </article>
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
      <CardContent className="text-muted-foreground">{children}</CardContent>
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
