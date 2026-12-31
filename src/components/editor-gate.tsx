import type { ReactNode } from "react";
import { EditorUnavailable } from "@/components/editor-unavailable";
import { PasswordForm } from "@/components/password-form";
import { Skeleton } from "@/components/ui/skeleton";
import { editorSecrets, type EditorSecrets } from "@/lib/editor-config";
import { hasSession } from "@/lib/session";

export async function EditorGate({
  children,
}: {
  children: (secrets: EditorSecrets) => ReactNode;
}) {
  const signedIn = await hasSession();
  const secrets = editorSecrets();

  if (!secrets) return <EditorUnavailable />;
  return signedIn ? children(secrets) : <PasswordForm />;
}

export function EditorSkeleton() {
  return (
    <div className="flex flex-col gap-4" role="status">
      <span className="sr-only">Loading the editor</span>
      <Skeleton className="h-48 w-full rounded-xl" />
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  );
}
