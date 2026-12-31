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
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { moveItem } from "@/lib/move-item";
import { blankStep, type RecipeDraft, type StepDraft } from "@/lib/recipe-draft";

export function StepRows({
  draft,
  setDraft,
}: {
  draft: RecipeDraft;
  setDraft: Dispatch<SetStateAction<RecipeDraft>>;
}) {
  const { instructions, ingredients } = draft;
  const named = ingredients.filter(({ item }) => item.trim());

  function change(key: string, patch: Partial<StepDraft>) {
    setDraft((current) => ({
      ...current,
      instructions: current.instructions.map((step) =>
        step.key === key ? { ...step, ...patch } : step,
      ),
    }));
  }

  return (
    <Section
      title="Steps"
      description="In cooking order. Choose the ingredients each step adds. A step such as Serve can add none."
    >
      <ol className="flex flex-col gap-3">
        {instructions.map((step, index) => (
          <li
            key={step.key}
            aria-label={`Step ${index + 1}`}
            className="flex flex-col gap-3 rounded-lg border bg-background/60 p-3"
          >
            <Field label={`Step ${index + 1} name`}>
              {(id) => (
                <Input
                  id={id}
                  className={CONTROL}
                  placeholder="Sauté Aromatics"
                  value={step.name}
                  onChange={(e) => change(step.key, { name: e.target.value })}
                />
              )}
            </Field>
            <Field label="Instructions">
              {(id) => (
                <Textarea
                  id={id}
                  className="bg-card"
                  value={step.text}
                  onChange={(e) => change(step.key, { text: e.target.value })}
                />
              )}
            </Field>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-medium">
                Ingredients added in this step
              </legend>
              {named.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Name an ingredient above to choose it here.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {named.map((ingredient) => (
                    <Toggle
                      key={ingredient.key}
                      type="button"
                      variant="outline"
                      className={`h-auto min-h-9 max-w-full py-1.5 text-left whitespace-normal ${PRESSABLE}`}
                      pressed={step.uses.includes(ingredient.key)}
                      onPressedChange={(pressed) =>
                        change(step.key, {
                          uses: pressed
                            ? [...step.uses, ingredient.key]
                            : step.uses.filter((key) => key !== ingredient.key),
                        })
                      }
                    >
                      {ingredient.quantity} {ingredient.item}
                    </Toggle>
                  ))}
                </div>
              )}
            </fieldset>
            <div className="flex items-center gap-2">
              <Toggle
                type="button"
                variant="outline"
                size="lg"
                className={PRESSABLE}
                pressed={step.emphasis}
                onPressedChange={(emphasis) => change(step.key, { emphasis })}
              >
                Highlight
              </Toggle>
              <RowActions
                name={`step ${index + 1}`}
                index={index}
                count={instructions.length}
                onMove={(by) =>
                  setDraft((current) => ({
                    ...current,
                    instructions: moveItem(current.instructions, index, by),
                  }))
                }
                onRemove={() =>
                  setDraft((current) => ({
                    ...current,
                    instructions: current.instructions.filter(
                      ({ key }) => key !== step.key,
                    ),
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
            instructions: [...current.instructions, blankStep()],
          }))
        }
      >
        Add step
      </AddRow>
    </Section>
  );
}
