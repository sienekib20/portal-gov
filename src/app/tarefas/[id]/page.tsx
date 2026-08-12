"use client";

import { EmptyState, InfoTile, PageHeader } from "@/components/layout/PageHeader";
import { FadeIn } from "@/components/motion/FadeIn";
import { useUi } from "@/components/providers/UiProvider";
import { ProgressBar } from "@/components/tarefas/TasksTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { currentUser } from "@/lib/data";
import { useTasks, useWorkflows } from "@/lib/store";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Clock3,
  FileText,
  Flag,
  History,
  Loader2,
  Paperclip,
  Pencil,
  Play,
  RotateCcw,
  Tag,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { use } from "react";

export default function TarefaDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const { toast } = useUi();
  const { tasks, hydrated, completeTask, reopenTask } = useTasks();
  const { workflows } = useWorkflows();

  const task = tasks.find((item) => item.id === id);

  if (!hydrated) {
    return (
      <section className="grid min-h-full place-items-center bg-surface p-6">
        <Loader2 className="h-5 w-5 animate-spin text-muted" />
        <span className="sr-only">A carregar a tarefa…</span>
      </section>
    );
  }

  if (!task) {
    return (
      <section className="min-h-full bg-surface p-3 md:p-4">
        <PageHeader
          crumbs={[{ label: "Tarefas", href: "/tarefas" }, { label: "Não encontrada" }]}
          eyebrow="Fluxos de trabalho"
          title="Tarefa não encontrada"
        />
        <div className="rounded-xl border border-line">
          <EmptyState
            title="Esta tarefa não existe"
            description={`Nenhuma tarefa corresponde ao identificador "${id}".`}
            action={
              <Link href="/tarefas">
                <Button variant="secondary">
                  <ArrowLeft className="h-4 w-4" />
                  Voltar às tarefas
                </Button>
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  const workflow = task.workflowId
    ? workflows.find((item) => item.id === task.workflowId)
    : undefined;

  const isDone = task.status === "Concluído";
  const history = [...(task.history ?? [])].reverse();

  return (
    <FadeIn>
      <section className="min-h-full bg-surface p-3 md:p-4">
        <PageHeader
          crumbs={[
            { label: "Tarefas", href: "/tarefas" },
            ...(workflow
              ? [{ label: workflow.name, href: `/fluxos/${workflow.id}` }]
              : []),
            { label: task.description },
          ]}
          eyebrow="Fluxos de trabalho"
          title={task.description}
          meta={
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="inline-flex items-center gap-1">
                <Tag className="h-3 w-3" />
                {task.type}
              </span>
              <span aria-hidden="true">·</span>
              <Badge tone={isDone ? "success" : "brand"}>{task.status}</Badge>
              <span aria-hidden="true">·</span>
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
            </span>
          }
          actions={
            <>
              <Link href={workflow ? `/fluxos/${workflow.id}` : "/tarefas"}>
                <Button variant="secondary">
                  <ArrowLeft className="h-4 w-4" />
                  Voltar
                </Button>
              </Link>

              <Link href={`/tarefas/${task.id}/editar`}>
                <Button variant="secondary">
                  <Pencil className="h-4 w-4" />
                  Editar
                </Button>
              </Link>

              {isDone ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    reopenTask(task.id, currentUser.name);
                    toast("Tarefa reaberta");
                  }}
                >
                  <RotateCcw className="h-4 w-4" />
                  Reabrir
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    completeTask(task.id, currentUser.name);
                    toast("Tarefa concluída");
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Concluir
                </Button>
              )}
            </>
          }
        />

        <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          {/* Coluna principal ----------------------------------------------- */}
          <div className="space-y-3">
            <div className="rounded-xl border border-line bg-canvas/60 p-4">
              <h2 className="mb-2 text-sm font-semibold text-ink">Descrição</h2>
              <p className="text-sm leading-relaxed text-ink-soft">
                {task.notes ?? "Sem notas adicionais para esta tarefa."}
              </p>

              <div className="mt-4 border-t border-line pt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs text-muted">
                  <span>Progresso</span>
                  <span className="tabular-nums">
                    {task.progress ?? (isDone ? 100 : 0)}%
                  </span>
                </div>
                <ProgressBar value={task.progress ?? (isDone ? 100 : 0)} />
              </div>
            </div>

            <div className="rounded-xl border border-line p-4">
              <h2 className="mb-3 text-sm font-semibold text-ink">Datas e prazos</h2>
              <div className="grid gap-2 sm:grid-cols-3">
                <InfoTile
                  label="Início"
                  icon={<Clock3 className="h-3.5 w-3.5" />}
                  value={task.startDate}
                />
                <InfoTile
                  label="Prazo"
                  icon={<CalendarClock className="h-3.5 w-3.5" />}
                  value={task.deadline}
                />
                <InfoTile
                  label="Conclusão"
                  icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                  value={
                    <span className={cn(isDone && "text-success")}>{task.dueDate}</span>
                  }
                />
              </div>
            </div>

            {task.attachments && task.attachments.length > 0 && (
              <div className="rounded-xl border border-line p-4">
                <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <Paperclip className="h-4 w-4 text-muted" />
                  Documentos associados
                </h2>
                <ul className="space-y-1.5">
                  {task.attachments.map((name) => (
                    <li key={name}>
                      <Link
                        href="/ficheiros"
                        className="flex items-center gap-2.5 rounded-lg border border-line px-3 py-2.5 transition hover:border-brand/30 hover:bg-accent-soft/50"
                      >
                        <FileText className="h-4 w-4 shrink-0 text-brand" />
                        <span className="truncate text-sm text-ink-soft">{name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Coluna lateral -------------------------------------------------- */}
          <div className="space-y-3">
            <div className="rounded-xl border border-line p-4">
              <h2 className="mb-3 text-sm font-semibold text-ink">Detalhes</h2>
              <div className="space-y-2">
                <InfoTile
                  label="Responsável"
                  icon={<UserRound className="h-3.5 w-3.5" />}
                  value={task.assignee ?? "Sem responsável"}
                />
                <InfoTile
                  label="Prioridade"
                  icon={<Flag className="h-3.5 w-3.5" />}
                  value={task.priority}
                />
                <InfoTile
                  label="Tipo"
                  icon={<Tag className="h-3.5 w-3.5" />}
                  value={task.type}
                />
              </div>

              {workflow && (
                <Link
                  href={`/fluxos/${workflow.id}`}
                  className="mt-3 flex items-center gap-2.5 rounded-lg border border-line bg-canvas/60 px-3 py-2.5 transition hover:border-brand/30 hover:bg-accent-soft/60"
                >
                  <Play className="h-4 w-4 shrink-0 text-brand" />
                  <span className="min-w-0">
                    <span className="block text-xs text-muted">Fluxo associado</span>
                    <span className="block truncate text-sm font-medium text-ink">
                      {workflow.name}
                    </span>
                  </span>
                </Link>
              )}
            </div>

            <div className="rounded-xl border border-line p-4">
              <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-ink">
                <History className="h-4 w-4 text-muted" />
                Histórico
              </h2>

              {history.length === 0 ? (
                <p className="text-sm text-muted">Ainda não há registos.</p>
              ) : (
                <ol className="space-y-3">
                  {history.map((event) => (
                    <li key={event.id} className="border-l-2 border-line pl-3">
                      <p className="text-sm text-ink-soft">
                        <span className="font-medium text-ink">{event.actor}</span>{" "}
                        {event.action}
                      </p>
                      {event.detail && (
                        <p className="mt-0.5 text-xs text-ink-soft">{event.detail}</p>
                      )}
                      <p className="mt-0.5 text-xs text-muted">{event.at}</p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </div>
      </section>
    </FadeIn>
  );
}
