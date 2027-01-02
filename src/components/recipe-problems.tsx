import { Icon } from "@/components/icon";

export function RecipeProblems({
  file,
  problems,
}: {
  file: string;
  problems: string[];
}) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm"
    >
      <p className="flex items-center gap-2 font-medium text-destructive">
        <Icon
          icon="fa-solid fa-triangle-exclamation"
          className="size-4 shrink-0"
          aria-hidden
        />
        This recipe file has a problem
      </p>
      <p className="mt-2 text-muted-foreground">
        Fix <code className="font-mono break-all text-foreground">{file}</code>{" "}
        to show the recipe.
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-5 break-words">
        {problems.map((problem, index) => (
          <li key={index}>{problem}</li>
        ))}
      </ul>
    </div>
  );
}
