import Image from "next/image";
import Link from "next/link";
import { RecipeFavoriteButton } from "@/components/favorite-heart";
import { Icon } from "@/components/icon";
import { PhotoCredit } from "@/components/photo-credit";
import { RecipeActions } from "@/components/recipe-actions";
import { RecipeIngredients } from "@/components/recipe-ingredients";
import type { Recipe } from "@/lib/recipe-schema";
import { recipeHero } from "@/lib/recipe-photos";
import { loadRecipe } from "@/lib/recipes";
import { titleFromSlug } from "@/lib/slug";

export function RecipeSheet({ recipe }: { recipe: Recipe }) {
  const photo = recipeHero(recipe);
  const totalTime =
    recipe.times.find(({ label }) => /total/i.test(label)) ?? recipe.times[0];
  const tags = uniqueLabels([
    recipe.course,
    recipe.cuisine,
    ...recipe.diet,
    ...recipe.method,
    ...recipe.tags,
  ]);

  return (
    <article
      // Tells the service worker this is a real recipe, worth keeping offline.
      data-offline-copy
      data-recipe-page
      className="recipe-sheet bg-white text-black"
    >
      <div className="grid border-b border-rex-line lg:grid-cols-2">
        <div className="relative flex min-h-[28rem] items-center justify-center bg-rex-hero px-7 py-16 lg:min-h-[720px] lg:py-[218px]">
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="font-recipe text-5xl font-bold text-black lg:text-[72px] lg:leading-none">
              {recipe.title}
            </h1>
            <p className="font-recipe text-xl text-black lg:text-2xl">
              {recipe.description}
            </p>
          </div>
        </div>
        <div className="relative min-h-[20rem] overflow-hidden border-rex-line lg:min-h-[720px] lg:border-l">
          {photo ? (
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              priority
              unoptimized={Boolean(photo.unsplash)}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[20rem] items-center justify-center bg-rex-hero lg:min-h-[720px]">
              <p className="font-recipe text-lg text-rex-muted">No photo yet</p>
            </div>
          )}
          {photo?.unsplash && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pt-10 pb-3">
              <div className="[&_a]:text-white [&_p]:text-white/90">
                <PhotoCredit photo={photo.unsplash} />
              </div>
            </div>
          )}
          {photo && !photo.unsplash && (
            <div className="absolute right-4 bottom-4 flex size-8 items-center justify-center rounded-full bg-[#f0e3e3] print:hidden">
              <Icon
                icon="fa-solid fa-camera"
                className="size-3.5 text-rex-ink"
                aria-hidden
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-12 gap-y-3 bg-rex px-4 py-6 text-white sm:px-8">
        <dl className="flex flex-wrap items-center gap-x-4 gap-y-2 text-base">
          {totalTime && (
            <div className="flex items-center gap-2">
              <dt className="font-recipe font-normal">{totalTime.label}</dt>
              <dd className="font-outfit font-bold">{totalTime.value}</dd>
            </div>
          )}
          <div className="flex items-center gap-2">
            <dt className="font-recipe font-normal">Yield</dt>
            <dd className="font-outfit font-bold">{recipe.yield}</dd>
          </div>
        </dl>
        <div className="ml-auto flex items-center gap-4 print:hidden">
          <RecipeFavoriteButton slug={recipe.slug} />
          <RecipeActions />
        </div>
      </div>

      <div className="grid gap-x-12 gap-y-10 p-4 sm:p-8 lg:grid-cols-[360px_minmax(0,1fr)]">
        <section>
          <h2 className="mb-6 border-b-2 border-rex-line pb-3 font-outfit text-[32px] font-bold">
            Ingredients
          </h2>
          <RecipeIngredients ingredients={recipe.ingredients} />
        </section>

        <section>
          <h2 className="mb-6 border-b-2 border-rex-line pb-3 font-outfit text-[32px] font-bold">
            Preparation
          </h2>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_226px]">
            <ol>
              {recipe.instructions.map((step, index) => (
                <li
                  key={index}
                  className="border-b border-rex-line py-4 first:pt-4"
                >
                  <h3 className="font-outfit text-2xl font-bold">
                    {index + 1}. {step.name}
                  </h3>
                  <p className="mt-2 font-recipe text-lg whitespace-pre-line">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
            <aside className="flex flex-col gap-6">
              {tags.length > 0 && (
                <div>
                  <h3 className="font-outfit text-lg font-bold">Tags</h3>
                  <ul className="mt-3 flex flex-wrap gap-2.5">
                    {tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-[20px] bg-rex-tag px-3 py-1 font-outfit text-xs text-rex uppercase"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {recipe.pairsWith.length > 0 && (
                <div>
                  <h3 className="font-outfit text-lg font-bold">
                    Goes well with
                  </h3>
                  <ul className="mt-3 flex flex-col gap-1 font-recipe text-base">
                    {recipe.pairsWith.map((slug) => (
                      <li key={slug}>
                        <PairedRecipe slug={slug} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <Link
                href={`/editor/${recipe.slug}`}
                className="font-outfit text-sm text-rex underline underline-offset-4 print:hidden"
              >
                Edit recipe
              </Link>
            </aside>
          </div>
        </section>
      </div>
    </article>
  );
}

function uniqueLabels(values: string[]) {
  const seen = new Set<string>();
  const labels: string[] = [];
  for (const value of values) {
    const key = value.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    labels.push(value);
  }
  return labels;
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
