import Link from "next/link";
import { Icon } from "@/components/icon";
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
      <Icon icon="fa-solid fa-arrow-left" data-icon="inline-start" aria-hidden />
      All recipes
    </Link>
  );
}
