import Ajv2020, { type ErrorObject } from "ajv/dist/2020";
import schema from "../../schemas/recipe.schema.json";

export type Ingredient = {
  id: string;
  quantity: string;
  item: string;
  preparation?: string;
  optional?: boolean;
};

export type Instruction = {
  name: string;
  text: string;
  ids: string[];
  emphasis?: boolean;
};

export type RecipePhoto = {
  url: string;
  alt: string;
  photographer?: string;
  photographerUrl?: string;
  photoUrl?: string;
};

export type Recipe = {
  title: string;
  slug: string;
  description: string;
  course: string;
  cuisine: string;
  diet: string[];
  method: string[];
  tags: string[];
  pairsWith: string[];
  favorite: boolean;
  photo?: RecipePhoto;
  yield: string;
  times: { label: string; value: string }[];
  ingredients: Ingredient[];
  instructions: Instruction[];
};

export type RecipeValidation =
  | { ok: true; recipe: Recipe }
  | { ok: false; problems: string[] };

const validateShape = new Ajv2020({ allErrors: true }).compile<Recipe>(schema);

export function validateRecipe(data: unknown): RecipeValidation {
  if (!validateShape(data)) {
    return {
      ok: false,
      problems: (validateShape.errors ?? []).map(describeError),
    };
  }

  const problems = findReferenceProblems(data);
  return problems.length > 0
    ? { ok: false, problems }
    : { ok: true, recipe: data };
}

// JSON Schema can't express uniqueness by id or references between arrays.
function findReferenceProblems({ ingredients, instructions }: Recipe) {
  const problems: string[] = [];
  const ids = new Set<string>();

  for (const { id } of ingredients) {
    if (ids.has(id)) problems.push(`Two ingredients have the id "${id}".`);
    ids.add(id);
  }

  for (const step of instructions) {
    for (const id of step.ids) {
      if (!ids.has(id)) {
        problems.push(
          `Step "${step.name}" uses "${id}", which is not an ingredient id.`,
        );
      }
    }
  }

  return problems;
}

function describeError({ instancePath, message, params }: ErrorObject) {
  const where = instancePath
    .slice(1)
    .split("/")
    .reduce(
      (path, part) =>
        /^\d+$/.test(part)
          ? `${path}[${part}]`
          : [path, part].filter(Boolean).join("."),
      "",
    );
  const extra =
    "additionalProperty" in params ? `: "${params.additionalProperty}"` : "";

  return `${where || "The recipe"} ${message}${extra}.`;
}
