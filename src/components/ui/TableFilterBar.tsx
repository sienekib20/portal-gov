"use client";

import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import type { ReactNode } from "react";

export function TableFilterBar({
  query,
  onQueryChange,
  placeholder = "Filtrar…",
  children,
  className,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  placeholder?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid items-end gap-2 rounded-xl border border-line bg-canvas/60 p-3",
        "sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]",
        className,
      )}
    >
      <div className="relative min-w-0 sm:col-span-2 lg:col-span-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={placeholder}
          className="h-11 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/15"
        />
      </div>
      {children}
    </div>
  );
}

export function DataTable({
  columns,
  children,
  empty,
  footer,
  minWidth = "800px",
}: {
  columns: ReactNode;
  children: ReactNode;
  empty?: ReactNode;
  footer?: ReactNode;
  minWidth?: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <div className="overflow-x-auto">
        <div style={{ minWidth }}>
          <div className="grid items-center gap-2 border-b border-line bg-canvas px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted [grid-template-columns:var(--cols)]">
            {columns}
          </div>
          {empty ?? children}
        </div>
      </div>
      {footer && (
        <div className="flex items-center justify-between border-t border-line px-3 py-2 text-xs text-muted">
          {footer}
        </div>
      )}
    </div>
  );
}
