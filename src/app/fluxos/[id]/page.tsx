"use client";

import { EmptyState, InfoTile, PageHeader } from "@/components/layout/PageHeader";
import { FadeIn } from "@/components/motion/FadeIn";
import { useUi } from "@/components/providers/UiProvider";
import { ProgressBar, TasksTable } from "@/components/tarefas/TasksTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { TableFilterBar } from "@/components/ui/TableFilterBar";
import { currentUser } from "@/lib/data";
import { tasksOfWorkflow, useTasks, useWorkflows, workflowProgress } from "@/lib/store";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock3,
  Flag,
  Hash,
  ListChecks,
  Loader2,
  UserRound,
  Users,
  Workflow as WorkflowIcon,
} from "lucide-react";
import Link from "next/link";
import { use, useMemo, useState } from "react";

export default function FluxoDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Nesta versão do Next os `params` são uma promessa; `use()` desembrulha-a.
  const { id } = use(params);

  const { toast } = useUi();
  const { workflows, hydrated: workflowsReady } = useWorkflows();
  const { tasks, hydrated: tasksReady, completeTask, reopenTask } = useTasks();

  const [q, setQ] = useState("");
  const [status, setStatus] = useState("Todos");
  const [priority, setPriority] = useState("Todas");

  const workflow = workflows.find((item) => item.id === id);
  const flowTasks = useMemo(() => tasksOfWorkflow(tasks, id), [tasks, id]);

  const filtered = useMemo(() => {
    return flowTasks.filter((task) => {
      if (status !== "Todos" && task.status !== status) return false;
      if (priority !== "Todas" && task.priority !== priority) return false;
      if (q.trim() && !task.description.toLowerCase().includes(q.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [flowTasks, status, priority, q]);

  // Enquanto o localStorage não hidrata não sabemos se o fluxo existe — mostrar
  // "não encontrado" antes disso daria um falso negativo a cada carregamento.
  if (!workflowsReady || !tasksReady) {
    return (
      <section className="grid min-h-full place-items-center bg-surface p-6">
        <Loader2 className="h-5 w-5 animate-spin text-muted" />
        <span className="sr-only">A carregar o fluxo…</span>
      </section>
    );
  }

  if (!workflow) {
    return (
      <section className="min-h-full bg-surface p-3 md:p-4">
        <PageHeader
          crumbs={[{ label: "Fluxos", href: "/fluxos" }, { label: "Não encontrado" }]}
          eyebrow="Gestão de processos"
          title="Fluxo não encontrado"
        />
        <div className="rounded-xl border border-line">
          <EmptyState
            title="Este fluxo não existe"
            description={`Nenhum fluxo corresponde ao identificador "${id}".`}
            action={
              <Link href="/fluxos">
                <Button variant="secondary">
                  <ArrowLeft className="h-4 w-4" />
                  Voltar aos fluxos
                </Button>
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  const progress = workflowProgress(tasks, id);
  const done = flowTasks.filter((task) => task.status === "Concluído").length;
  const steps = workflow.steps ?? [];

  return (
    <FadeIn>
      <section className="min-h-full bg-surface p-3 md:p-4">
        <PageHeader
          crumbs={[{ label: "Fluxos", href: "/fluxos" }, { label: workflow.name }]}
          eyebrow="Gestão de processos"
          title={workflow.name}
          meta={
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {workflow.reference && (
                <span className="inline-flex items-center gap-1 font-mono text-xs">
                  <Hash className="h-3 w-3" />
                  {workflow.reference}
                </span>
              )}
              <span aria-hidden="true">·</span>
              <span>{workflow.type}</span>
              <span aria-hidden="true">·</span>
              <span>
                iniciado {workflow.started}
                {workflow.owner ? ` por ${workflow.owner}` : ""}
              </span>
            </span>
          }
          actions={
            <>
              <Link href="/fluxos">
                <Button variant="secondary">
                  <ArrowLeft className="h-4 w-4" />
                  Voltar
                </Button>
              </Link>
              <Button
                onClick={() =>
                  toast(
                    workflow.status === "Concluído"
                      ? "Este fluxo já está concluído"
                      : "Acompanhamento activado",
                  )
                }
              >
                <WorkflowIcon className="h-4 w-4" />
                Acompanhar
              </Button>
            </>
          }
        />

        {/* Resumo do fluxo -------------------------------------------------- */}
        <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="rounded-xl border border-line bg-canvas/60 p-4">
            {workflow.description && (
              <p className="text-sm leading-relaxed text-ink-soft">
                {workflow.description}
              </p>
            )}

            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <InfoTile
                label="Estado"
                icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                value={
                  <Badge
                    tone={
                      workflow.status === "Concluído"
                        ? "success"
                        : workflow.status === "Atrasado"
                          ? "accent"
                          : "brand"
                    }
                  >
                    {workflow.status}
                  </Badge>
                }
              />
              <InfoTile
                label="Prioridade"
                icon={<Flag className="h-3.5 w-3.5" />}
                value={workflow.priority}
              />
              <InfoTile
                label="Prazo"
                icon={<CalendarClock className="h-3.5 w-3.5" />}
                value={workflow.deadline}
              />
              <InfoTile
                label="Responsável"
                icon={<UserRound className="h-3.5 w-3.5" />}
                value={workflow.owner ?? currentUser.name}
              />
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <ListChecks className="h-3.5 w-3.5" />
                  Progresso das tarefas
                </span>
                <span className="tabular-nums">
                  {done} de {flowTasks.length} concluída{done === 1 ? "" : "s"}
                </span>
              </div>
              <ProgressBar value={progress} />
            </div>
          </div>

          {/* Etapas + participantes ----------------------------------------- */}
          <div className="space-y-3">
            {steps.length > 0 && (
              <div className="rounded-xl border border-line p-4">
                <h2 className="mb-3 text-sm font-semibold text-ink">Etapas do fluxo</h2>
                <ol className="space-y-0">
                  {steps.map((step, index) => {
                    const isLast = index === steps.length - 1;

                    return (
                      <li key={step.id} className="flex gap-3">
                        {/* Linha vertical a ligar as etapas — a leitura de
                            sequência vem daqui, não do texto. */}
                        <div className="flex flex-col items-center">
                          {step.status === "Concluído" ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                          ) : step.status === "Em curso" ? (
                            <Clock3 className="h-4 w-4 shrink-0 text-brand" />
                          ) : (
                            <Circle className="h-4 w-4 shrink-0 text-muted" />
                          )}
                          {!isLast && <span className="my-1 w-px flex-1 bg-line" />}
                        </div>

                        <div className={cn("min-w-0 pb-4", isLast && "pb-0")}>
                          <p
                            className={cn(
                              "text-sm font-medium",
                              step.status === "Pendente" ? "text-muted" : "text-ink",
                            )}
                          >
                            {step.name}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">
                            {step.owner}
                            {step.completedAt ? ` · ${step.completedAt}` : ""}
                          </p>
                          {step.note && (
                            <p className="mt-1 text-xs text-ink-soft">{step.note}</p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            {workflow.participants && workflow.participants.length > 0 && (
              <div className="rounded-xl border border-line p-4">
                <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <Users className="h-4 w-4 text-muted" />
                  Participantes
                </h2>
                <ul className="flex flex-wrap gap-1.5">
                  {workflow.participants.map((person) => (
                    <li
                      key={person}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas/60 py-1 pl-1 pr-2.5"
                    >
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-brand/10 text-[10px] font-semibold text-brand">
                        {initials(person)}
                      </span>
                      <span className="text-xs text-ink-soft">{person}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Tarefas do fluxo -------------------------------------------------- */}
        <div className="mt-5">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-ink">Tarefas deste fluxo</h2>
              <p className="mt-0.5 text-sm text-muted">
                {filtered.length} de {flowTasks.length} tarefa
                {flowTasks.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          <TableFilterBar
            query={q}
            onQueryChange={setQ}
            placeholder="Filtrar tarefas deste fluxo…"
            className="mb-3 lg:grid-cols-[minmax(0,1.4fr)_repeat(2,minmax(0,1fr))]"
          >
            <Select
              label="Estado"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option>Todos</option>
              <option>Ativo</option>
              <option>Concluído</option>
            </Select>
            <Select
              label="Prioridade"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option>Todas</option>
              <option>Alta</option>
              <option>Média</option>
              <option>Baixa</option>
            </Select>
          </TableFilterBar>

          <TasksTable
            tasks={filtered}
            variant="flow"
            onComplete={(taskId) => {
              completeTask(taskId, currentUser.name);
              toast("Tarefa concluída");
            }}
            onReopen={(taskId) => {
              reopenTask(taskId, currentUser.name);
              toast("Tarefa reaberta");
            }}
            emptyState={
              <EmptyState
                title={
                  flowTasks.length === 0
                    ? "Este fluxo ainda não tem tarefas"
                    : "Nenhuma tarefa corresponde aos filtros"
                }
                description={
                  flowTasks.length === 0
                    ? "As tarefas criadas neste fluxo aparecem aqui."
                    : "Alargue os critérios para ver mais resultados."
                }
                action={
                  flowTasks.length > 0 ? (
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setQ("");
                        setStatus("Todos");
                        setPriority("Todas");
                      }}
                    >
                      Mostrar todas
                    </Button>
                  ) : null
                }
              />
            }
          />
        </div>
      </section>
    </FadeIn>
  );
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);

  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
