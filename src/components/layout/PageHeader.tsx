"use client";

import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Cabeçalho de página, com a mesma anatomia que as listagens já usavam
 * (sobretítulo em maiúsculas, título, linha de contexto) mais uma trilha de
 * navegação.
 *
 * A trilha só aparece nas páginas de segundo nível: sem ela, quem entra num
 * detalhe através de uma ligação directa não tem como saber onde está nem como
 * subir.
 */

export type Crumb = { label: string; href?: string };

export function PageHeader({
  eyebrow,
  title,
  meta,
  actions,
  crumbs,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  crumbs?: Crumb[];
  className?: string;
}) {
  return (
    <div className={cn("mb-4", className)}>
      {crumbs && crumbs.length > 0 && (
        <nav aria-label="Trilha de navegação" className="mb-2">
          <ol className="flex flex-wrap items-center gap-1 text-xs text-muted">
            {crumbs.map((crumb, index) => {
              const isLast = index === crumbs.length - 1;

              return (
                <li key={`${crumb.label}-${index}`} className="flex items-center gap-1">
                  {crumb.href && !isLast ? (
                    <Link
                      href={crumb.href}
                      className="rounded px-1 py-0.5 transition hover:bg-accent-soft hover:text-brand"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      className={cn("px-1 py-0.5", isLast && "font-medium text-ink-soft")}
                      aria-current={isLast ? "page" : undefined}
                    >
                      {crumb.label}
                    </span>
                  )}

                  {!isLast && (
                    <ChevronRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              {eyebrow}
            </p>
          )}

          <h1 className="text-2xl font-bold text-ink md:text-3xl">{title}</h1>

          {meta && <div className="mt-1 text-sm text-muted">{meta}</div>}
        </div>

        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

/**
 * Bloco de informação rotulada, repetido nos detalhes de fluxo e de tarefa.
 */
export function InfoTile({
  label,
  value,
  icon,
  className,
}: {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-lg border border-line px-3 py-2.5", className)}>
      <div className="mb-1 flex items-center gap-1.5 text-xs text-muted">
        {icon}
        {label}
      </div>
      <div className="text-sm font-medium text-ink">{value}</div>
    </div>
  );
}

/** Estado vazio partilhado — quando um id não existe ou uma lista está vazia. */
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="px-4 py-16 text-center">
      <p className="text-xl font-bold text-ink">{title}</p>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      {action && <div className="mt-4 flex justify-center gap-2">{action}</div>}
    </div>
  );
}
