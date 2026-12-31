import type { Ingredient } from "@/lib/recipe-schema";

export function IngredientText({ ingredient }: { ingredient: Ingredient }) {
  return (
    <>
      <strong className="font-bold text-sheet-accent">
        {ingredient.quantity}
      </strong>{" "}
      {ingredient.item}
      {ingredient.preparation && (
        <em className="text-sheet-muted"> ({ingredient.preparation})</em>
      )}
      {ingredient.optional && (
        <em className="text-sheet-muted"> (optional)</em>
      )}
    </>
  );
}
