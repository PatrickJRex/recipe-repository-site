import type { Recipe } from "@/lib/recipe-schema";

/** An empty block under one or more neighbouring step columns. */
export type MatrixGap = { row: number; rowSpan: number; colSpan: number };

/**
 * Sizes the cells of the preparation matrix, where ingredients are rows and
 * steps are columns.
 *
 * Every step cell starts at the first row, because a step works on everything
 * already in the pot, and ends at the last ingredient added so far. A step that
 * adds nothing, such as Serve, covers every row.
 */
export function layoutMatrix({ ingredients, instructions }: Recipe) {
  const rowCount = ingredients.length;
  const rowsById = new Map(ingredients.map(({ id }, row) => [id, row + 1]));

  let added = 0;
  const stepRowSpans = instructions.map(({ ids }) => {
    if (ids.length === 0) return rowCount;
    added = Math.max(added, ...ids.map((id) => rowsById.get(id) ?? 0));
    return added;
  });

  const edges = [...new Set(stepRowSpans)]
    .filter((span) => span < rowCount)
    .sort((a, b) => a - b);

  const gaps = edges.flatMap((row, index) => {
    const rowSpan = (edges[index + 1] ?? rowCount) - row;
    const runs: MatrixGap[] = [];
    stepRowSpans.forEach((span, column) => {
      if (span > row) return;
      if (column > 0 && stepRowSpans[column - 1] <= row) {
        runs[runs.length - 1].colSpan += 1;
      } else {
        runs.push({ row, rowSpan, colSpan: 1 });
      }
    });
    return runs;
  });

  return { stepRowSpans, gaps };
}
