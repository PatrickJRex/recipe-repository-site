import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import "@/lib/fontawesome";

export function Icon({
  icon,
  className,
  ...props
}: { icon: IconProp | (string & {}) } & Omit<
  ComponentProps<typeof FontAwesomeIcon>,
  "icon"
>) {
  return (
    <FontAwesomeIcon
      icon={icon as IconProp}
      className={cn("pointer-events-none", className)}
      {...props}
    />
  );
}
