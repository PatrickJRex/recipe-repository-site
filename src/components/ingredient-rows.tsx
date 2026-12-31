import type { Dispatch, SetStateAction } from "react";
import {
  AddRow,
  CONTROL,
  Field,
  PRESSABLE,
  RowActions,
  Section,
} from "@/components/form-parts";
import { Input } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";
import {
  blankIngredient,
  type IngredientDraft,
  type RecipeDraft,
} from "@/lib/recipe-draft";
import { moveItem } from "@/lib/move-item";

export function IngredientRows({
  draft,
  setDraft,
}: {
  draft: RecipeDraft;
  setDraft: Dispatch<SetStateAction<RecipeDraft>>;
}) {
  const { ingredients } = draft;

  function change(key: string, patch: Partial<IngredientDraft>) {
    setDraft((current) => ({
      ...current,
      ingredients: current.ingredients.map((ingredient) =>
        ingredient.key === key ? { ...ingredient, ...patch } : ingredient,
      ),
    }));
  }

  return (
    <Section
      title="Ingredients"
      description="List them in the order they’re used. This is the row order on the recipe card."
    >
      <ol className="flex flex-col gap-3">
        {ingredients.map((ingredient, index) => (
          <li
            key={ingredient.key}
            aria-label={`Ingredient ${index + 1}`}
            className="flex flex-col gap-3 rounded-lg border bg-background/60 p-3"
          >
            <div className="grid gap-3 sm:grid-cols-[10rem_1fr_1fr]">
              <Field label="Quantity">
                {(id) => (
                  <Input
                    id={id}
                    className={CONTROL}
                    placeholder="1 cup"
                    value={ingredient.quantity}
                    onChange={(e) =>
                      change(ingredient.key, { quantity: e.target.value })
                    }
                  />
                )}
              </Field>
              <Field label="Ingredient">
                {(id) => (
                  <Input
                    id={id}
                    className={CONTROL}
                    placeholder="crushed tomatoes"
                    value={ingredient.item}
                    onChange={(e) =>
                      change(ingredient.key, { item: e.target.value })
                    }
                  />
                )}
              </Field>
              <Field label="Preparation (optional)">
                {(id) => (
                  <Input
                    id={id}
                    className={CONTROL}
                    placeholder="diced"
                    value={ingredient.preparation}
                    onChange={(e) =>
                      change(ingredient.key, { preparation: e.target.value })
                    }
                  />
                )}
              </Field>
            </div>
            <div className="flex items-center gap-2">
              <Toggle
                type="button"
                variant="outline"
                size="lg"
                className={PRESSABLE}
                pressed={ingredient.optional}
                onPressedChange={(optional) =>
                  change(ingredient.key, { optional })
                }
              >
                Optional
              </Toggle>
              <RowActions
                name={`ingredient ${index + 1}`}
                index={index}
                count={ingredients.length}
                onMove={(by) =>
                  setDraft((current) => ({
                    ...current,
                    ingredients: moveItem(current.ingredients, index, by),
                  }))
                }
                onRemove={() =>
                  setDraft((current) => ({
                    ...current,
                    ingredients: current.ingredients.filter(
                      ({ key }) => key !== ingredient.key,
                    ),
                    instructions: current.instructions.map((step) => ({
                      ...step,
                      uses: step.uses.filter((key) => key !== ingredient.key),
                    })),
                  }))
                }
              />
            </div>
          </li>
        ))}
      </ol>
      <AddRow
        onClick={() =>
          setDraft((current) => ({
            ...current,
            ingredients: [...current.ingredients, blankIngredient()],
          }))
        }
      >
        Add ingredient
      </AddRow>
    </Section>
  );
}
