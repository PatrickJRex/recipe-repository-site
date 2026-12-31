import { cn } from "cn";
import { IngredientText } from "@/components/ingredient-text";
import { layoutMatrix } from "@/lib/matrix";
import type { Recipe } from "@/lib/recipe-schema";

const CELL = "border border-sheet-line px-2 py-1";
const HEAD =
  "border border-sheet-accent bg-sheet-accent px-2 py-1.5 text-left text-xs font-bold tracking-wide text-white uppercase";

export function RecipeMatrix({ recipe }: { recipe: Recipe }) {
  const { ingredients, instructions } = recipe;
  const { stepRowSpans, gaps } = layoutMatrix(recipe);

  return (
    <div className="overflow-x-auto print:overflow-visible">
      <table
        className="w-full table-fixed border-collapse text-[0.8125rem] leading-snug print:min-w-0!"
        style={{ minWidth: `${15 + instructions.length * 6}rem` }}
      >
        <caption className="sr-only">
          Ingredients are rows and steps are columns, read left to right. A step
          covers the ingredients in the pot by the end of it.
        </caption>
        <colgroup>
          <col className="w-[36%]" />
          {instructions.map((_, index) => (
            <col key={index} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className={HEAD}>
              Ingredients &amp; Prep
            </th>
            <th scope="colgroup" colSpan={instructions.length} className={HEAD}>
              Process Workflow (Left to Right)
            </th>
          </tr>
        </thead>
        <tbody>
          {ingredients.map((ingredient, row) => (
            <tr key={ingredient.id} className="break-inside-avoid">
              <th scope="row" className={cn(CELL, "text-left font-normal")}>
                <IngredientText ingredient={ingredient} />
              </th>
              {row === 0 &&
                instructions.map((step, index) => (
                  <td
                    key={index}
                    rowSpan={stepRowSpans[index]}
                    className={cn(
                      CELL,
                      "align-middle wrap-break-word",
                      step.emphasis && "bg-sheet-highlight",
                    )}
                  >
                    <p className="font-bold">
                      {index + 1}. {step.name}
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sheet-muted">
                      {step.text}
                    </p>
                  </td>
                ))}
              {gaps
                .filter((gap) => gap.row === row)
                .map((gap, index) => (
                  <td
                    key={`gap-${index}`}
                    rowSpan={gap.rowSpan}
                    colSpan={gap.colSpan}
                    className={CELL}
                  />
                ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
