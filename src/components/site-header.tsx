import { CookingPot, Plus } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="border-b bg-card print:hidden">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md font-heading text-lg font-semibold whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <CookingPot className="size-5 text-primary" aria-hidden />
          Recipe Box
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/"
            className={buttonVariants({ variant: "ghost", size: "lg" })}
          >
            Recipes
          </Link>
          <Link href="/editor" className={buttonVariants({ size: "lg" })}>
            <Plus data-icon="inline-start" aria-hidden />
            <span>
              Add<span className="max-sm:sr-only"> recipe</span>
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
