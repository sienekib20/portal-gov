"use client";

import { Badge } from "@/components/ui/Badge";
import type { Task } from "@/lib/data";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Eye, MoreHorizontal, Pencil, Play, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useState } from "react";

/**
 * Tabela de tarefas partilhada pela listagem global (/tarefas) e pela lista de
 * tarefas dentro de um fluxo (/fluxos/[id]).
 *
 * Existe para que as duas não divirjam: antes, alterar a aparência de uma linha
 * obrigaria a repetir a mudança em dois sítios, e mais tarde ou mais cedo um
 * deles ficava para trás.
 *
 * As variantes só mudam as colunas. Comportamento, estados e acções são os
 * mesmos nos dois contextos.
 */

type Variant = "global" | "flow";

const LAYOUT: Record<Variant, { cols: string; minWidth: string }> = {
  global: {
    cols: "grid-cols-[40px_1.5fr_1fr_0.75fr_0.75fr_0.75fr_0.7fr_88px]",
    minWidth: "880px",
  },
  flow: {
    cols: "grid-cols-[1.6fr_1fr_0.8fr_0.7fr_0.7fr_88px]",
    minWidth: "720px",
  },
};

export function TasksTable({
  tasks,
  variant = "global",
  selected = [],
  onToggleSelect,
  onToggleAll,
  onComplete,
  onReopen,
  emptyState,
}: {
  tasks: Task[];
  variant?: Variant;
  selected?: string[];
  onToggleSelect?: (id: string) => void;
  onToggleAll?: () => void;
  onComplete?: (id: string) => void;
  onReopen?: (id: string) => void;
  emptyState?: ReactNode;
}) {
  const router = useRouter();
  const [hovered, setHovered] = useState<string | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);

  const layout = LAYOUT[variant];
  const selectable = variant === "global" && Boolean(onToggleSelect);
  const allVisibleSelected =
    tasks.length > 0 && tasks.every((task) => selected.includes(task.id));

  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <div className="overflow-x-auto">
        <div style={{ minWidth: layout.minWidth }}>
          {/* Cabeçalho */}
          <div
            className={cn(
              "grid items-center gap-2 border-b border-line bg-canvas px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted",
              layout.cols,
            )}
          >
            {selectable && (
              <label className="grid place-items-center">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={onToggleAll}
                  aria-label="Seleccionar todas as tarefas visíveis"
                  className="h-4 w-4 accent-[var(--brand)]"
                />
              </label>
            )}

            <span>Descrição</span>

            {variant === "global" ? (
              <>
                <span>Tipo</span>
                <span>Início</span>
                <span>Conclusão</span>
                <span>Prazo</span>
              </>
            ) : (
              <>
                <span>Responsável</span>
                <span>Prazo</span>
                <span>Progresso</span>
              </>
            )}

            <span>Prioridade</span>
            <span className="text-right">Acções</span>
          </div>

          {tasks.length === 0 ? (
            emptyState ?? (
              <div className="px-4 py-16 text-center">
                <p className="text-xl font-bold text-ink">Não há tarefas</p>
                <p className="mt-1 text-sm text-muted">
                  Nada corresponde aos critérios actuais.
                </p>
              </div>
            )
          ) : (
            <div>
              {tasks.map((task, index) => {
                const isSelected = selected.includes(task.id);
                const isHovered = hovered === task.id;
                const isDone = task.status === "Concluído";

                return (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.03, 0.24) }}
                    onMouseEnter={() => setHovered(task.id)}
                    onMouseLeave={() => {
                      setHovered(null);
                      if (menuFor === task.id) setMenuFor(null);
                    }}
                    className={cn(
                      "group relative grid items-center gap-2 border-b border-line px-3 py-3 transition",
                      layout.cols,
                      isSelected ? "bg-accent-soft" : "hover:bg-accent-soft/45",
                    )}
                  >
                    {selectable && (
                      <label
                        className="grid place-items-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelect?.(task.id)}
                          aria-label={`Seleccionar ${task.description}`}
                          className="h-4 w-4 accent-[var(--brand)]"
                        />
                      </label>
                    )}

                    {/* A descrição é a ligação para o detalhe — a linha inteira
                        não é clicável porque contém checkbox e botões. */}
                    <Link href={`/tarefas/${task.id}`} className="min-w-0 text-left">
                      <p className="truncate font-medium text-ink transition group-hover:text-brand">
                        {task.description}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-1.5 py-0.5",
                            isDone
                              ? "bg-success-soft text-success"
                              : "bg-brand/10 text-brand",
                          )}
                        >
                          {task.status}
                        </span>
                      </p>
                    </Link>

                    {variant === "global" ? (
                      <>
                        <p className="truncate text-sm text-ink-soft">{task.type}</p>
                        <p className="text-sm text-muted">{task.startDate}</p>
                        <p className="text-sm text-muted">{task.dueDate}</p>
                        <p className="text-sm text-ink-soft">{task.deadline}</p>
                      </>
                    ) : (
                      <>
                        <p className="truncate text-sm text-ink-soft">
                          {task.assignee ?? "Sem responsável"}
                        </p>
                        <p className="text-sm text-ink-soft">{task.deadline}</p>
                        <div className="min-w-0">
                          <ProgressBar value={task.progress ?? (isDone ? 100 : 0)} />
                        </div>
                      </>
                    )}

                    <div>
                      <Badge
                        tone={
                          task.priority === "Alta"
                            ? "accent"
                            : task.priority === "Média"
                              ? "brand"
                              : "muted"
                        }
                      >
                        {task.priority}
                      </Badge>
                    </div>

                    <div className="relative flex justify-end gap-1">
                      <AnimatePresence>
                        {(isHovered || isSelected || menuFor === task.id) && (
                          <motion.div
                            initial={{ opacity: 0, x: 6 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 6 }}
                            className="flex items-center gap-1"
                          >
                            <IconBtn
                              label="Ver detalhe"
                              onClick={() => router.push(`/tarefas/${task.id}`)}
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </IconBtn>

                            {!isDone && onComplete && (
                              <IconBtn
                                label="Concluir"
                                onClick={() => onComplete(task.id)}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              </IconBtn>
                            )}

                            <IconBtn
                              label="Mais acções"
                              onClick={() =>
                                setMenuFor((v) => (v === task.id ? null : task.id))
                              }
                            >
                              <MoreHorizontal className="h-3.5 w-3.5" />
                            </IconBtn>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <AnimatePresence>
                        {menuFor === task.id && (
                          <motion.div
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 4 }}
                            className="absolute right-0 top-9 z-20 w-48 overflow-hidden rounded-lg border border-line bg-surface shadow-lg"
                          >
                            <MenuItem onClick={() => router.push(`/tarefas/${task.id}`)}>
                              <Eye className="h-3.5 w-3.5" />
                              Abrir detalhe
                            </MenuItem>
                            <MenuItem
                              onClick={() => router.push(`/tarefas/${task.id}/editar`)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Editar tarefa
                            </MenuItem>
                            {task.workflowId && (
                              <MenuItem
                                onClick={() => router.push(`/fluxos/${task.workflowId}`)}
                              >
                                <Play className="h-3.5 w-3.5" />
                                Abrir fluxo
                              </MenuItem>
                            )}
                            {isDone
                              ? onReopen && (
                                  <MenuItem
                                    onClick={() => {
                                      onReopen(task.id);
                                      setMenuFor(null);
                                    }}
                                  >
                                    <RotateCcw className="h-3.5 w-3.5" />
                                    Reabrir tarefa
                                  </MenuItem>
                                )
                              : onComplete && (
                                  <MenuItem
                                    onClick={() => {
                                      onComplete(task.id);
                                      setMenuFor(null);
                                    }}
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Marcar concluída
                                  </MenuItem>
                                )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProgressBar({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className="flex items-center gap-2">
      <div
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-500",
            clamped === 100 ? "bg-success" : "bg-brand",
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className="w-9 shrink-0 text-right text-xs tabular-nums text-muted">
        {clamped}%
      </span>
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  label,
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-surface text-ink-soft shadow-sm transition hover:border-brand/30 hover:text-brand"
    >
      {children}
    </button>
  );
}

function MenuItem({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-ink-soft transition hover:bg-accent-soft hover:text-brand"
    >
      {children}
    </button>
  );
}
