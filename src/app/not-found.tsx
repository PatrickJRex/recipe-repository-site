import Link from "next/link";
import { Icon } from "@/components/icon";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export default function NotFound() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon="fa-solid fa-magnifying-glass" aria-hidden />
        </EmptyMedia>
        <EmptyTitle className="text-lg">
          <h1>Page not found</h1>
        </EmptyTitle>
        <EmptyDescription>
          There’s nothing at this address. The link may be mistyped.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link href="/" className={buttonVariants({ size: "lg" })}>
          Back to recipes
        </Link>
      </EmptyContent>
    </Empty>
  );
}
