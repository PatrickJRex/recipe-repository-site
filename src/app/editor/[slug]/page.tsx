import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackToRecipes } from "@/components/back-to-recipes";
import { EditorUnavailable } from "@/components/editor-unavailable";
import { PageHeading } from "@/components/page-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { isRecipeSlug, titleFromSlug } from "@/lib/slug";

export const metadata: Metadata = {
  title: "Edit recipe",
};

export default function EditRecipePage({
  params,
}: PageProps<"/editor/[slug]">) {
  return (
    <div className="flex flex-col gap-6">
      <BackToRecipes />
      <Suspense fallback={<Skeleton className="h-10 w-2/3 max-w-sm" />}>
        {params.then(({ slug }) => (
          <EditHeading slug={slug} />
        ))}
      </Suspense>
      <EditorUnavailable />
    </div>
  );
}

function EditHeading({ slug }: { slug: string }) {
  if (!isRecipeSlug(slug)) notFound();

  return (
    <PageHeading
      title={`Edit ${titleFromSlug(slug)}`}
      description="Change the ingredients or steps for this recipe."
    />
  );
}
