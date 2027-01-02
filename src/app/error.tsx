"use client";

import { useEffect } from "react";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Empty role="alert">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon="fa-solid fa-triangle-exclamation" aria-hidden />
        </EmptyMedia>
        <EmptyTitle className="text-lg">
          <h1>Something went wrong</h1>
        </EmptyTitle>
        <EmptyDescription>
          This page couldn’t be shown. Trying again may fix it.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="lg" onClick={() => retry()}>
          Try again
        </Button>
      </EmptyContent>
    </Empty>
  );
}
