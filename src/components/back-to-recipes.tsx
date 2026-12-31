import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function BackToRecipes() {
  return (
    <Link
      href="/"
      className={buttonVariants({
        variant: "ghost",
        size: "lg",
        className: "-ml-2.5 self-start print:hidden",
      })}
    >
      <ArrowLeft data-icon="inline-start" aria-hidden />
      All recipes
    </Link>
  );
}
