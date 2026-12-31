import type { Metadata } from "next";
import { Suspense } from "react";
import { BackToRecipes } from "@/components/back-to-recipes";
import { EditorGate, EditorSkeleton } from "@/components/editor-gate";
import { PageHeading } from "@/components/page-heading";
import { RecipeForm } from "@/components/recipe-form";

export const metadata: Metadata = {
  title: "Add a recipe",
};

export default function NewRecipePage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <BackToRecipes />
      <PageHeading
        title="Add a recipe"
        description="Write down the ingredients and steps so it’s easy to cook again."
      />
      <Suspense fallback={<EditorSkeleton />}>
        <EditorGate>{() => <RecipeForm />}</EditorGate>
      </Suspense>
    </div>
  );
}
