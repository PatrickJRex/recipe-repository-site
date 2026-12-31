import Link from "next/link";
import { RecipeMatrix } from "@/components/recipe-matrix";
import { RecipeSteps } from "@/components/recipe-steps";
import type { Recipe } from "@/lib/recipe-schema";
import { loadRecipe } from "@/lib/recipes";
import { titleFromSlug } from "@/lib/slug";

const SECTION_TITLE =
  "mb-2 text-base font-bold tracking-wide text-sheet-accent uppercase";

export function RecipeSheet({ recipe }: { recipe: Recipe }) {
  const facts = [{ label: "Yield", value: recipe.yield }, ...recipe.times];

  return (
    <article
      // Tells the service worker this is a real recipe, worth keeping offline.
      data-offline-copy
      className="recipe-sheet flex flex-col gap-4 rounded-xl bg-sheet p-4 text-sheet-ink ring-1 ring-foreground/10 sm:p-8 print:gap-2 print:rounded-none print:p-0 print:ring-0"
    >
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-balance text-sheet-accent uppercase sm:text-3xl">
          {recipe.title}
        </h1>
        <p className="mt-1 text-sm text-pretty">{recipe.description}</p>
      </header>

      <dl className="grid grid-cols-3 gap-px border border-sheet-line bg-sheet-line text-center sm:flex sm:flex-wrap print:flex print:flex-wrap">
        {facts.map((fact, index) => (
          <div key={index} className="flex-1 bg-sheet px-2 py-1.5">
            <dt className="text-[0.6875rem] font-bold tracking-wide text-sheet-muted uppercase">
              {fact.label}
            </dt>
            <dd className="text-sm font-bold">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <section className="border-t-2 border-sheet-accent pt-3 max-md:print:block print:pt-1">
        <div className="hidden md:block print:block">
          <h2 className={SECTION_TITLE}>Preparation &amp; Assembly Matrix</h2>
          <RecipeMatrix recipe={recipe} />
        </div>
        <div className="md:hidden print:hidden">
          <h2 className={SECTION_TITLE}>Preparation &amp; Assembly</h2>
          <RecipeSteps recipe={recipe} />
        </div>
      </section>

      {recipe.pairsWith.length > 0 && (
        <section className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <h2 className="font-bold text-sheet-accent">Goes well with</h2>
          <ul className="flex flex-wrap gap-x-3">
            {recipe.pairsWith.map((slug) => (
              <li key={slug}>
                <PairedRecipe slug={slug} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

async function PairedRecipe({ slug }: { slug: string }) {
  const paired = await loadRecipe(slug);
  if (!paired) return titleFromSlug(slug);

  return (
    <Link href={`/recipes/${slug}`} className="underline underline-offset-4">
      {paired.title}
    </Link>
  );
}
