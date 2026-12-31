import type { Metadata } from "next";
import { BackToRecipes } from "@/components/back-to-recipes";
import { EditorUnavailable } from "@/components/editor-unavailable";
import { PageHeading } from "@/components/page-heading";

export const metadata: Metadata = {
  title: "Add a recipe",
};

export default function NewRecipePage() {
  return (
    <div className="flex flex-col gap-6">
      <BackToRecipes />
      <PageHeading
        title="Add a recipe"
        description="Write down the ingredients and steps so it’s easy to cook again."
      />
      <EditorUnavailable />
    </div>
  );
}
