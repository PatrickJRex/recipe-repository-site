import { PencilLine, TriangleAlert } from "lucide-react";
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
          You can still read every recipe. To add or change them here, the site
          owner needs to set two secrets: <code>ADMIN_PASSWORD</code> for the
          editor and <code>GITHUB_TOKEN</code> for saving.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export function EditorLoadFailed({ reason }: { reason: string }) {
  return (
    <Empty className="border bg-card py-16" role="alert">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <TriangleAlert aria-hidden />
        </EmptyMedia>
        <EmptyTitle className="text-lg">
          This recipe couldn’t be opened
        </EmptyTitle>
        <EmptyDescription>{reason}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
