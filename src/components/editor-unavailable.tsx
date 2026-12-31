import { PencilLine } from "lucide-react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export function EditorUnavailable() {
  return (
    <Empty className="border bg-card py-16">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <PencilLine aria-hidden />
        </EmptyMedia>
        <EmptyTitle className="text-lg">Saving isn’t set up yet</EmptyTitle>
        <EmptyDescription>
          The recipe form isn’t ready, so recipes can’t be added or changed from
          the site for now.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
