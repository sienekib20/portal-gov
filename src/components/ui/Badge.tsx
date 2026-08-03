import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function Badge({
  children,
  tone = "brand",
  className,
}: {
  children: ReactNode;
  tone?: "brand" | "success" | "accent" | "muted" | "teal";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
        tone === "brand" && "bg-brand/10 text-brand",
        tone === "success" && "bg-success-soft text-success",
        tone === "accent" && "bg-accent-soft text-accent",
        tone === "muted" && "bg-ink/5 text-muted",
        tone === "teal" && "bg-teal-soft text-teal",
        className,
      )}
    >
      {children}
    </span>
  );
}
