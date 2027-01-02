import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "Offline",
};

/** What the service worker shows for a page this device hasn't saved. */
export default function OfflinePage() {
  return (
    <Empty data-offline-copy>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon="fa-solid fa-link-slash" aria-hidden />
        </EmptyMedia>
        <EmptyTitle className="text-lg">
          <h1>This page isn’t available offline</h1>
        </EmptyTitle>
        <EmptyDescription>
          Recipes you’ve already opened on this device still work. Open this one
          once with a connection to keep it too. Adding and editing need a
          connection.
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
