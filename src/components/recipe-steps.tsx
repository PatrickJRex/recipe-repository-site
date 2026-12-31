import { cn } from "cn";
import { IngredientText } from "@/components/ingredient-text";
import type { Ingredient, Recipe } from "@/lib/recipe-schema";

export function RecipeSteps({ recipe }: { recipe: Recipe }) {
  const { ingredients, instructions } = recipe;
  const used = new Set(instructions.flatMap((step) => step.ids));
  const unused = ingredients.filter(({ id }) => !used.has(id));

  return (
    <div className="space-y-3">
      <ol className="space-y-3">
        {instructions.map((step, index) => (
          <li
            key={index}
            className={cn(
              "rounded-lg border border-sheet-line p-3",
              step.emphasis && "bg-sheet-highlight",
            )}
          >
            <h3 className="text-base font-bold">
              {index + 1}. {step.name}
            </h3>
            <IngredientList
              ingredients={ingredients.filter(({ id }) =>
                step.ids.includes(id),
              )}
            />
            <p className="mt-2 text-base/relaxed whitespace-pre-line">
              {step.text}
            </p>
          </li>
        ))}
      </ol>
      {unused.length > 0 && (
        <div className="rounded-lg border border-sheet-line p-3">
          <h3 className="text-base font-bold">Also on the ingredient list</h3>
          <IngredientList ingredients={unused} />
        </div>
      )}
    </div>
  );
}

function IngredientList({ ingredients }: { ingredients: Ingredient[] }) {
  if (ingredients.length === 0) return null;

  return (
    <ul className="mt-2 divide-y divide-sheet-line border-y border-sheet-line text-sm">
      {ingredients.map((ingredient) => (
        <li key={ingredient.id} className="py-1.5">
          <IngredientText ingredient={ingredient} />
        </li>
      ))}
    </ul>
  );
}
