import { useId, type ReactNode } from "react";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export const CONTROL = "h-10 bg-card";
export const PRESSABLE =
  "bg-card aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary";

export function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          <h2>{title}</h2>
        </CardTitle>
        {description && <p className="text-muted-foreground">{description}</p>}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">{children}</CardContent>
    </Card>
  );
}

export function Field({
  label,
  hint,
  className = "",
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <Label htmlFor={id}>{label}</Label>
      {children(id)}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Reorder and remove controls for one row of a list. */
export function RowActions({
  name,
  index,
  count,
  onMove,
  onRemove,
}: {
  name: string;
  index: number;
  count: number;
  onMove?: (by: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div className="ml-auto flex gap-1">
      {onMove && (
        <>
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            aria-label={`Move ${name} up`}
            disabled={index === 0}
            onClick={() => onMove(-1)}
          >
            <Icon icon="fa-solid fa-arrow-up" aria-hidden />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            aria-label={`Move ${name} down`}
            disabled={index === count - 1}
            onClick={() => onMove(1)}
          >
            <Icon icon="fa-solid fa-arrow-down" aria-hidden />
          </Button>
        </>
      )}
      <Button
        type="button"
        variant="ghost"
        size="icon-lg"
        aria-label={`Remove ${name}`}
        disabled={count === 1}
        onClick={onRemove}
      >
        <Icon icon="fa-solid fa-trash" aria-hidden />
      </Button>
    </div>
  );
}

export function AddRow({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="h-10 self-start"
      onClick={onClick}
    >
      <Icon icon="fa-solid fa-plus" data-icon="inline-start" aria-hidden />
      {children}
    </Button>
  );
}
