"use client";

import { FadeIn } from "@/components/motion/FadeIn";
import { useUi } from "@/components/providers/UiProvider";
import { StartWorkflowModal } from "@/components/tarefas/StartWorkflowModal";
import { TaskDetailModal } from "@/components/tarefas/TaskDetailModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { TableFilterBar } from "@/components/ui/TableFilterBar";
import { usePersistedState } from "@/hooks/usePersistedState";
import { tasks as seedTasks, type Task } from "@/lib/data";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Eye,
  FilterX,
  MoreHorizontal,
  Play,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type TaskFilters = {
  status: string;
  deadline: string;
  workflowType: string;
  taskType: string;
  mineOnly: boolean;
};

const defaultFilters: TaskFilters = {
  status: "Todos",
  deadline: "Todos",
  workflowType: "Todos",
  taskType: "Todos",
  mineOnly: false,
};

export default function TarefasPage() {
  const { toast } = useUi();
  const [filters, setFilters] = usePersistedState<TaskFilters>(
    "sidebar:tarefas:filters:v2",
    defaultFilters,
  );
  const [items, setItems] = useState<Task[]>(seedTasks);
  const [tableStatus, setTableStatus] = useState("Todos");
  const [tablePriority, setTablePriority] = useState("Todas");
  const [tableType, setTableType] = useState("Todos");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [detail, setDetail] = useState<Task | null>(null);
  const [startOpen, setStartOpen] = useState(false);

  // Sync table status when sidebar status changes
  useEffect(() => {
    if (filters.status !== "Todos") setTableStatus(filters.status);
  }, [filters.status]);

  useEffect(() => {
    if (filters.workflowType !== "Todos") setTableType(filters.workflowType);
  }, [filters.workflowType]);

  const filtered = useMemo(() => {
    return items.filter((t) => {
      if (filters.status !== "Todos" && t.status !== filters.status) return false;
      if (filters.deadline === "Sem data" && t.deadline !== "—") return false;
      if (filters.deadline === "Atrasado" && t.status === "Concluído") return false;
      if (
        filters.workflowType !== "Todos" &&
        t.type !== filters.workflowType
      ) {
        return false;
      }
      if (tableStatus !== "Todos" && t.status !== tableStatus) return false;
      if (tablePriority !== "Todas" && t.priority !== tablePriority) return false;
      if (tableType !== "Todos" && t.type !== tableType) return false;
      if (q.trim() && !t.description.toLowerCase().includes(q.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [items, filters, tableStatus, tablePriority, tableType, q]);

  const clearAll = () => {
    setFilters(defaultFilters);
    setTableStatus("Todos");
    setTablePriority("Todas");
    setTableType("Todos");
    setQ("");
    setSelected([]);
    toast("Filtros limpos");
  };

  const hasFilters =
    filters.status !== "Todos" ||
    filters.deadline !== "Todos" ||
    filters.workflowType !== "Todos" ||
    filters.mineOnly ||
    tableStatus !== "Todos" ||
    tablePriority !== "Todas" ||
    tableType !== "Todos" ||
    !!q.trim();

  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const completeTasks = (ids: string[]) => {
    if (ids.length === 0) return;
    setItems((prev) =>
      prev.map((t) =>
        ids.includes(t.id) ? { ...t, status: "Concluído", dueDate: "Hoje" } : t,
      ),
    );
    setSelected((prev) => prev.filter((id) => !ids.includes(id)));
    setDetail(null);
    setMenuFor(null);
    toast(ids.length === 1 ? "Tarefa concluída" : `${ids.length} tarefas concluídas`);
  };

  const completeTask = (id: string) => completeTasks([id]);

  const allVisibleSelected =
    filtered.length > 0 && filtered.every((t) => selected.includes(t.id));

  return (
    <FadeIn>
      <section className="min-h-full bg-surface p-3 md:p-4">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Lista de trabalho
            </p>
            <h1 className="text-2xl font-bold text-ink">Minhas tarefas</h1>
            <p className="mt-1 text-sm text-muted">
              {hasFilters
                ? [
                    filters.status !== "Todos" ? filters.status : null,
                    filters.deadline !== "Todos" ? filters.deadline : null,
                    filters.workflowType !== "Todos"
                      ? filters.workflowType
                      : null,
                    tablePriority !== "Todas" ? tablePriority : null,
                    q.trim() ? `“${q.trim()}”` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "Filtros activos"
                : `${filtered.length} tarefa${filtered.length === 1 ? "" : "s"}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <AnimatePresence>
              {selected.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  className="flex gap-2"
                >
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => completeTasks(selected)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Concluir ({selected.length})
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
            {hasFilters && (
              <Button variant="secondary" onClick={clearAll}>
                <FilterX className="h-4 w-4" />
                Limpar filtros
              </Button>
            )}
            <Button onClick={() => setStartOpen(true)}>
              <Play className="h-4 w-4" />
              Iniciar fluxo de trabalho
            </Button>
          </div>
        </div>

        <TableFilterBar
          query={q}
          onQueryChange={setQ}
          placeholder="Filtrar por descrição…"
          className="mb-3"
        >
          <Select
            label="Estado"
            value={tableStatus}
            onChange={(e) => {
              setTableStatus(e.target.value);
              setFilters((f) => ({
                ...f,
                status: e.target.value === "Todos" ? "Todos" : e.target.value,
              }));
            }}
          >
            <option>Todos</option>
            <option>Ativo</option>
            <option>Concluído</option>
          </Select>
          <Select
            label="Prioridade"
            value={tablePriority}
            onChange={(e) => setTablePriority(e.target.value)}
          >
            <option>Todas</option>
            <option>Alta</option>
            <option>Média</option>
            <option>Baixa</option>
          </Select>
          <Select
            label="Tipo"
            value={tableType}
            onChange={(e) => {
              setTableType(e.target.value);
              setFilters((f) => ({
                ...f,
                workflowType:
                  e.target.value === "Todos" ? "Todos" : e.target.value,
              }));
            }}
          >
            <option>Todos</option>
            <option>Despacho/Tratamento</option>
            <option>Assinatura Digital</option>
            <option>Aprovação</option>
          </Select>
        </TableFilterBar>

        <div className="overflow-hidden rounded-xl border border-line">
          <div className="overflow-x-auto">
            <div className="min-w-[800px]">
              <div className="grid grid-cols-[40px_1.5fr_1fr_0.75fr_0.75fr_0.75fr_0.7fr_88px] items-center gap-2 border-b border-line bg-canvas px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
                <label className="grid place-items-center">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={() => {
                      if (allVisibleSelected) {
                        setSelected((prev) =>
                          prev.filter((id) => !filtered.some((t) => t.id === id)),
                        );
                      } else {
                        setSelected((prev) => [
                          ...new Set([...prev, ...filtered.map((t) => t.id)]),
                        ]);
                      }
                    }}
                    className="h-4 w-4 accent-[var(--brand)]"
                  />
                </label>
                <span>Descrição</span>
                <span>Tipo</span>
                <span>Início</span>
                <span>Conclusão</span>
                <span>Prazo</span>
                <span>Prioridade</span>
                <span className="text-right">Acções</span>
              </div>

              {filtered.length === 0 ? (
                <div className="px-4 py-16 text-center">
                  <p className="text-xl font-bold text-ink">Não há tarefas</p>
                  <p className="mt-1 text-sm text-muted">
                    Limpe os filtros ou inicie um novo fluxo de trabalho.
                  </p>
                  <div className="mt-4 flex justify-center gap-2">
                    <Button variant="secondary" onClick={clearAll}>
                      Mostrar todas
                    </Button>
                    <Button onClick={() => setStartOpen(true)}>
                      <Play className="h-4 w-4" />
                      Iniciar fluxo
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  {filtered.map((task, index) => {
                    const isSelected = selected.includes(task.id);
                    const isHovered = hovered === task.id;
                    return (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                        onMouseEnter={() => setHovered(task.id)}
                        onMouseLeave={() => {
                          setHovered(null);
                          if (menuFor === task.id) setMenuFor(null);
                        }}
                        className={cn(
                          "group relative grid grid-cols-[40px_1.5fr_1fr_0.75fr_0.75fr_0.75fr_0.7fr_88px] items-center gap-2 border-b border-line px-3 py-3 transition",
                          isSelected
                            ? "bg-accent-soft"
                            : "hover:bg-accent-soft/45",
                        )}
                      >
                        <label
                          className="grid place-items-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelect(task.id)}
                            className="h-4 w-4 accent-[var(--brand)]"
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => setDetail(task)}
                          className="min-w-0 text-left"
                        >
                          <p className="truncate font-medium text-ink transition group-hover:text-brand">
                            {task.description}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">
                            <span
                              className={cn(
                                "inline-flex rounded-full px-1.5 py-0.5",
                                task.status === "Ativo"
                                  ? "bg-brand/10 text-brand"
                                  : "bg-success-soft text-success",
                              )}
                            >
                              {task.status}
                            </span>
                          </p>
                        </button>

                        <p className="truncate text-sm text-ink-soft">
                          {task.type}
                        </p>
                        <p className="text-sm text-muted">{task.startDate}</p>
                        <p className="text-sm text-muted">{task.dueDate}</p>
                        <p className="text-sm text-ink-soft">{task.deadline}</p>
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
                                  label="Ver"
                                  onClick={() => setDetail(task)}
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </IconBtn>
                                {task.status !== "Concluído" && (
                                  <IconBtn
                                    label="Concluir"
                                    onClick={() => completeTask(task.id)}
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                  </IconBtn>
                                )}
                                <IconBtn
                                  label="Mais"
                                  onClick={() =>
                                    setMenuFor((v) =>
                                      v === task.id ? null : task.id,
                                    )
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
                                className="absolute right-0 top-9 z-20 w-44 overflow-hidden rounded-lg border border-line bg-surface shadow-lg"
                              >
                                <MenuItem
                                  onClick={() => {
                                    setDetail(task);
                                    setMenuFor(null);
                                  }}
                                >
                                  Abrir detalhe
                                </MenuItem>
                                <MenuItem
                                  onClick={() => {
                                    toast("Fluxo aberto (demo)");
                                    setMenuFor(null);
                                  }}
                                >
                                  Abrir fluxo
                                </MenuItem>
                                {task.status !== "Concluído" && (
                                  <MenuItem
                                    onClick={() => completeTask(task.id)}
                                  >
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

        <div className="mt-3 flex items-center justify-between text-xs text-muted">
          <span>
            {filtered.length === 0
              ? "0 – 0 de 0"
              : `1 – ${filtered.length} de ${filtered.length}`}
          </span>
          {selected.length > 0 && (
            <span className="rounded-full bg-accent-soft px-2.5 py-1 text-brand">
              {selected.length} seleccionada{selected.length > 1 ? "s" : ""}
            </span>
          )}
        </div>
      </section>

      <TaskDetailModal
        task={detail}
        open={!!detail}
        onClose={() => setDetail(null)}
        onComplete={completeTask}
        onOpenFlow={(id) => {
          toast(`Fluxo da tarefa ${id}`);
          setDetail(null);
        }}
      />

      <StartWorkflowModal
        open={startOpen}
        onClose={() => setStartOpen(false)}
        onStart={({ type, description, priority }) => {
          const created: Task = {
            id: `t-${Date.now()}`,
            description,
            type,
            startDate: "Hoje",
            dueDate: "—",
            deadline: "Sem data",
            priority: priority as Task["priority"],
            status: "Ativo",
          };
          setItems((prev) => [created, ...prev]);
          toast("Fluxo iniciado");
        }}
      />
    </FadeIn>
  );
}

function IconBtn({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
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

function MenuItem({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="block w-full px-3 py-2 text-left text-sm text-ink-soft transition hover:bg-accent-soft hover:text-brand"
    >
      {children}
    </button>
  );
}
