"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { FadeIn } from "@/components/motion/FadeIn";
import { useUi } from "@/components/providers/UiProvider";
import { StartWorkflowModal } from "@/components/tarefas/StartWorkflowModal";
import { TasksTable } from "@/components/tarefas/TasksTable";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/layout/PageHeader";
import { Select } from "@/components/ui/Select";
import { TableFilterBar } from "@/components/ui/TableFilterBar";
import { usePersistedState } from "@/hooks/usePersistedState";
import { currentUser, type Task } from "@/lib/data";
import { useTasks } from "@/lib/store";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, FilterX, Play } from "lucide-react";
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

  // Chave mantida tal como estava: é a mesma que a barra lateral escreve.
  const [filters, setFilters] = usePersistedState<TaskFilters>(
    "sidebar:tarefas:filters:v2",
    defaultFilters,
  );

  // As tarefas passaram a vir do store partilhado, para que concluir aqui,
  // no detalhe ou dentro de um fluxo seja sempre a mesma alteração.
  const { tasks, setTasks, completeTask, reopenTask } = useTasks();

  const [tableStatus, setTableStatus] = useState("Todos");
  const [tablePriority, setTablePriority] = useState("Todas");
  const [tableType, setTableType] = useState("Todos");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [startOpen, setStartOpen] = useState(false);

  // Sincroniza a tabela quando o estado muda a partir da barra lateral.
  // Comportamento herdado da versão anterior desta página: a navegação lateral
  // escreve no armazenamento e a tabela tem de acompanhar.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (filters.status !== "Todos") setTableStatus(filters.status);
  }, [filters.status]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (filters.workflowType !== "Todos") setTableType(filters.workflowType);
  }, [filters.workflowType]);

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (filters.status !== "Todos" && t.status !== filters.status) return false;
      if (filters.deadline === "Sem data" && t.deadline !== "—") return false;
      if (filters.deadline === "Atrasado" && t.status === "Concluído") return false;
      if (filters.workflowType !== "Todos" && t.type !== filters.workflowType) {
        return false;
      }
      if (filters.mineOnly && t.assignee !== currentUser.name) return false;
      if (tableStatus !== "Todos" && t.status !== tableStatus) return false;
      if (tablePriority !== "Todas" && t.priority !== tablePriority) return false;
      if (tableType !== "Todos" && t.type !== tableType) return false;
      if (q.trim() && !t.description.toLowerCase().includes(q.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [tasks, filters, tableStatus, tablePriority, tableType, q]);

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

  const toggleAll = () => {
    const allSelected =
      filtered.length > 0 && filtered.every((t) => selected.includes(t.id));

    setSelected((prev) =>
      allSelected
        ? prev.filter((id) => !filtered.some((t) => t.id === id))
        : [...new Set([...prev, ...filtered.map((t) => t.id)])],
    );
  };

  const completeMany = (ids: string[]) => {
    if (ids.length === 0) return;

    ids.forEach((id) => completeTask(id, currentUser.name));
    setSelected((prev) => prev.filter((id) => !ids.includes(id)));
    toast(ids.length === 1 ? "Tarefa concluída" : `${ids.length} tarefas concluídas`);
  };

  return (
    <FadeIn>
      <section className="min-h-full bg-surface p-3 md:p-4">
        <PageHeader
          eyebrow="Lista de trabalho"
          title="Minhas tarefas"
          meta={
            hasFilters
              ? [
                  filters.status !== "Todos" ? filters.status : null,
                  filters.deadline !== "Todos" ? filters.deadline : null,
                  filters.workflowType !== "Todos" ? filters.workflowType : null,
                  tablePriority !== "Todas" ? tablePriority : null,
                  q.trim() ? `“${q.trim()}”` : null,
                ]
                  .filter(Boolean)
                  .join(" · ") || "Filtros activos"
              : `${filtered.length} tarefa${filtered.length === 1 ? "" : "s"}`
          }
          actions={
            <>
              <AnimatePresence>
                {selected.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                  >
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => completeMany(selected)}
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
            </>
          }
        />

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
                workflowType: e.target.value === "Todos" ? "Todos" : e.target.value,
              }));
            }}
          >
            <option>Todos</option>
            <option>Despacho/Tratamento</option>
            <option>Assinatura Digital</option>
            <option>Aprovação</option>
          </Select>
        </TableFilterBar>

        <TasksTable
          tasks={filtered}
          variant="global"
          selected={selected}
          onToggleSelect={toggleSelect}
          onToggleAll={toggleAll}
          onComplete={(id) => {
            completeTask(id, currentUser.name);
            toast("Tarefa concluída");
          }}
          onReopen={(id) => {
            reopenTask(id, currentUser.name);
            toast("Tarefa reaberta");
          }}
          emptyState={
            <EmptyState
              title="Não há tarefas"
              description="Limpe os filtros ou inicie um novo fluxo de trabalho."
              action={
                <>
                  <Button variant="secondary" onClick={clearAll}>
                    Mostrar todas
                  </Button>
                  <Button onClick={() => setStartOpen(true)}>
                    <Play className="h-4 w-4" />
                    Iniciar fluxo
                  </Button>
                </>
              }
            />
          }
        />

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
            assignee: currentUser.name,
            progress: 0,
            history: [
              {
                id: `evt-${Date.now()}`,
                actor: currentUser.name,
                action: "criou a tarefa",
                at: new Intl.DateTimeFormat("pt-PT", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
                  .format(new Date())
                  .replace(",", ""),
              },
            ],
          };

          setTasks((prev) => [created, ...prev]);
          toast("Fluxo iniciado");
        }}
      />
    </FadeIn>
  );
}
