import { BookOpen, Plus } from "lucide-react";
import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export default function RecipeListPage() {
  return (
    <div className="flex flex-1 flex-col gap-8">
      <PageHeading
        title="Recipes"
        description="The dishes we like enough to make again, all in one place."
      />
      <Empty className="border bg-card py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BookOpen aria-hidden />
          </EmptyMedia>
          <EmptyTitle className="text-lg">No recipes yet</EmptyTitle>
          <EmptyDescription>
            Recipes will show up here once the first one is added.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link href="/editor" className={buttonVariants({ size: "lg" })}>
            <Plus data-icon="inline-start" aria-hidden />
            Add a recipe
          </Link>
        </EmptyContent>
      </Empty>
    </div>
  );
}
