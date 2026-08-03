"use client";

import { cn } from "@/lib/utils";
import type { SelectHTMLAttributes } from "react";

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  hint?: string;
};

export function Select({ label, hint, className, id, children, ...props }: Props) {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <label className="block w-full">
      {label && (
        <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>
      )}
      <select
        id={selectId}
        className={cn(
          "select-native h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink outline-none transition",
          "hover:border-brand/40 focus:border-brand focus:ring-4 focus:ring-brand/15",
          "disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}
