import { BookOpen, Plus } from "lucide-react";
import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { RecipeProblems } from "@/components/recipe-problems";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { loadRecipes, type LoadedRecipe } from "@/lib/recipes";
import { isRecipeSlug } from "@/lib/slug";

export default function RecipeListPage() {
  const recipes = loadRecipes();

  return (
    <div className="flex flex-1 flex-col gap-8">
      <PageHeading
        title="Recipes"
        description="The dishes we like enough to make again, all in one place."
      />
      {recipes.length === 0 ? (
        <NoRecipes />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {recipes.map((entry) => (
            <li key={entry.file}>
              <RecipeCard entry={entry} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RecipeCard({ entry }: { entry: LoadedRecipe }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>
          <h2 className="text-lg font-semibold">
            {isRecipeSlug(entry.slug) ? (
              <Link
                href={`/recipes/${entry.slug}`}
                className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {entry.title}
              </Link>
            ) : (
              entry.title
            )}
          </h2>
        </CardTitle>
        {entry.ok && (
          <CardDescription>{entry.recipe.description}</CardDescription>
        )}
      </CardHeader>
      {!entry.ok && (
        <CardContent>
          <RecipeProblems file={entry.file} problems={entry.problems} />
        </CardContent>
      )}
    </Card>
  );
}

function NoRecipes() {
  return (
    <Empty className="border bg-card py-16">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <BookOpen aria-hidden />
        </EmptyMedia>
        <EmptyTitle className="text-lg">No recipes yet</EmptyTitle>
        <EmptyDescription>
          Recipes will show up here once the first one is added.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link href="/editor" className={buttonVariants({ size: "lg" })}>
          <Plus data-icon="inline-start" aria-hidden />
          Add a recipe
        </Link>
      </EmptyContent>
    </Empty>
  );
}
