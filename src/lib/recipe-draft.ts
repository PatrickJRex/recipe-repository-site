import type { Recipe, RecipePhoto } from "@/lib/recipe-schema";
import { isRecipeSlug } from "@/lib/slug";

export type TimeDraft = { key: string; label: string; value: string };

export type IngredientDraft = {
  key: string;
  /** Set for a saved ingredient, so its id survives a rename. */
  id?: string;
  quantity: string;
  item: string;
  preparation: string;
  optional: boolean;
};

export type StepDraft = {
  key: string;
  name: string;
  text: string;
  /** Keys of the ingredients this step adds. */
  uses: string[];
  emphasis: boolean;
};

/** A recipe while it is being typed. List fields are comma-separated text. */
export type RecipeDraft = {
  title: string;
  slug: string;
  description: string;
  course: string;
  cuisine: string;
  diet: string;
  method: string;
  tags: string;
  pairsWith: string;
  favorite: boolean;
  photo: RecipePhoto | null;
  yield: string;
  times: TimeDraft[];
  ingredients: IngredientDraft[];
  instructions: StepDraft[];
};

export function newKey() {
  return Math.random().toString(36).slice(2, 10);
}

export function blankTime(key = newKey(), label = ""): TimeDraft {
  return { key, label, value: "" };
}

export function blankIngredient(key = newKey()): IngredientDraft {
  return { key, quantity: "", item: "", preparation: "", optional: false };
}

export function blankStep(key = newKey()): StepDraft {
  return { key, name: "", text: "", uses: [], emphasis: false };
}

export function emptyDraft(): RecipeDraft {
  return {
    title: "",
    slug: "",
    description: "",
    course: "",
    cuisine: "",
    diet: "",
    method: "",
    tags: "",
    pairsWith: "",
    favorite: false,
    photo: null,
    yield: "",
    // Fixed keys, so the server and browser render the same first rows.
    times: [blankTime("time-1", "Total Time")],
    ingredients: [blankIngredient("ingredient-1")],
    instructions: [blankStep("step-1")],
  };
}

export function draftFromRecipe(recipe: Recipe): RecipeDraft {
  return {
    ...recipe,
    diet: recipe.diet.join(", "),
    method: recipe.method.join(", "),
    tags: recipe.tags.join(", "),
    pairsWith: recipe.pairsWith.join(", "),
    photo: recipe.photo ?? null,
    times: recipe.times.map((time, index) => ({
      ...time,
      key: `time-${index + 1}`,
    })),
    ingredients: recipe.ingredients.map((ingredient) => ({
      key: ingredient.id,
      id: ingredient.id,
      quantity: ingredient.quantity,
      item: ingredient.item,
      preparation: ingredient.preparation ?? "",
      optional: ingredient.optional ?? false,
    })),
    instructions: recipe.instructions.map((step, index) => ({
      key: `step-${index + 1}`,
      name: step.name,
      text: step.text,
      uses: step.ids,
      emphasis: step.emphasis ?? false,
    })),
  };
}

export function recipeFromDraft(draft: RecipeDraft): Recipe {
  const taken = new Set(draft.ingredients.flatMap(({ id }) => id ?? []));
  const ingredients = draft.ingredients.map((ingredient) => ({
    key: ingredient.key,
    id: ingredient.id ?? uniqueId(ingredient.item, taken),
    quantity: ingredient.quantity.trim(),
    item: ingredient.item.trim(),
    preparation: ingredient.preparation.trim() || undefined,
    optional: ingredient.optional || undefined,
  }));

  return {
    title: draft.title.trim(),
    slug: draft.slug,
    description: draft.description.trim(),
    course: slugify(draft.course),
    cuisine: slugify(draft.cuisine),
    diet: labels(draft.diet),
    method: labels(draft.method),
    tags: labels(draft.tags),
    pairsWith: labels(draft.pairsWith),
    favorite: draft.favorite,
    ...(draft.photo ? { photo: draft.photo } : {}),
    yield: draft.yield.trim(),
    times: draft.times.map(({ label, value }) => ({
      label: label.trim(),
      value: value.trim(),
    })),
    ingredients: ingredients.map(
      ({ id, quantity, item, preparation, optional }) => ({
        id,
        quantity,
        item,
        preparation,
        optional,
      }),
    ),
    instructions: draft.instructions.map((step) => ({
      name: step.name.trim(),
      text: step.text.trim(),
      ids: ingredients
        .filter(({ key }) => step.uses.includes(key))
        .map(({ id }) => id),
      emphasis: step.emphasis || undefined,
    })),
  };
}

/** What still has to be filled in before the recipe can be saved. */
export function missingFields(draft: RecipeDraft) {
  const filled = (...values: string[]) => values.every((value) => value.trim());
  const rows = <Row>(list: Row[], complete: (row: Row) => unknown) =>
    list.length > 0 && list.every(complete);

  const checks: [string, unknown][] = [
    ["title", filled(draft.title)],
    ["address", isRecipeSlug(draft.slug)],
    ["description", filled(draft.description)],
    ["course", slugify(draft.course)],
    ["cuisine", slugify(draft.cuisine)],
    ["yield", filled(draft.yield)],
    ["times", rows(draft.times, (t) => filled(t.label, t.value))],
    [
      "ingredient quantities and names",
      rows(draft.ingredients, (i) => filled(i.quantity, i.item)),
    ],
    [
      "step names and instructions",
      rows(draft.instructions, (s) => filled(s.name, s.text)),
    ],
  ];

  return checks.filter(([, ok]) => !ok).map(([name]) => name);
}

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/\p{Mark}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function labels(value: string) {
  return [...new Set(value.split(",").map(slugify).filter(Boolean))];
}

function uniqueId(item: string, taken: Set<string>) {
  const base = slugify(item).slice(0, 40).replace(/-$/, "") || "ingredient";
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  taken.add(id);
  return id;
}
