"use client";

import { Circle, CircleCheck } from "lucide-react";
import { useState } from "react";
import type { Ingredient } from "@/lib/recipe-schema";

export function RecipeIngredients({
  ingredients,
}: {
  ingredients: Ingredient[];
}) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  return (
    <ul className="flex flex-col gap-3">
      {ingredients.map((ingredient) => {
        const isChecked = Boolean(checked[ingredient.id]);
        return (
          <li key={ingredient.id}>
            <label className="flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                className="sr-only"
                checked={isChecked}
                onChange={() =>
                  setChecked((current) => ({
                    ...current,
                    [ingredient.id]: !current[ingredient.id],
                  }))
                }
              />
              {isChecked ? (
                <CircleCheck
                  className="size-3 shrink-0 text-rex"
                  aria-hidden
                />
              ) : (
                <Circle className="size-3 shrink-0 text-rex" aria-hidden />
              )}
              <span className="font-recipe text-base text-black">
                <strong className="font-bold">{ingredient.quantity}</strong>{" "}
                {ingredient.item}
                {ingredient.preparation && (
                  <em className="text-rex-muted"> ({ingredient.preparation})</em>
                )}
                {ingredient.optional && (
                  <em className="text-rex-muted"> (optional)</em>
                )}
              </span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}
