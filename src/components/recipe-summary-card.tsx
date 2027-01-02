import Link from "next/link";
import { Icon } from "@/components/icon";
import { RecipeProblems } from "@/components/recipe-problems";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { RecipeSummary, ValidSummary } from "@/lib/recipe-filters";
import { titleFromSlug } from "@/lib/slug";

export function RecipeSummaryCard({ recipe }: { recipe: RecipeSummary }) {
  return (
    <Card className="relative h-full transition-shadow has-[h2_a:hover]:shadow-md">
      <CardHeader>
        <CardTitle className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold">
            {recipe.href ? (
              // The pseudo-element stretches the link over the whole card.
              <Link
                href={recipe.href}
                className="rounded-sm outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
              >
                {recipe.title}
              </Link>
            ) : (
              recipe.title
            )}
          </h2>
          {recipe.ok && recipe.favorite && (
            <Icon
              icon="fa-solid fa-heart"
              className="mt-1 size-4 shrink-0 text-primary"
              aria-label="Favorite"
              role="img"
            />
          )}
        </CardTitle>
        {recipe.ok && <CardDescription>{recipe.description}</CardDescription>}
      </CardHeader>
      <CardContent className="mt-auto">
        {recipe.ok ? (
          <CatalogLine recipe={recipe} />
        ) : (
          <RecipeProblems file={recipe.file} problems={recipe.problems} />
        )}
      </CardContent>
    </Card>
  );
}

function CatalogLine({ recipe }: { recipe: ValidSummary }) {
  const labels = new Set([
    recipe.course,
    recipe.cuisine,
    ...recipe.method,
    ...recipe.diet,
  ]);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {recipe.totalTime && (
        <span className="mr-1 flex items-center gap-1 text-xs font-medium">
          <Icon icon="fa-solid fa-clock" className="size-3.5" aria-hidden />
          <span className="sr-only">Total time</span>
          {recipe.totalTime}
        </span>
      )}
      {[...labels].map((label) => (
        <Badge key={label} variant="secondary">
          {titleFromSlug(label)}
        </Badge>
      ))}
    </div>
  );
}
