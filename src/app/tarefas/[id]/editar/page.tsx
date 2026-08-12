"use client";

import { EmptyState, PageHeader } from "@/components/layout/PageHeader";
import { FadeIn } from "@/components/motion/FadeIn";
import { useUi } from "@/components/providers/UiProvider";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { currentUser, members, type Task } from "@/lib/data";
import { useTasks, useWorkflows } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ArrowLeft, Loader2, Save, TriangleAlert, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useMemo, useState } from "react";

/** Campos editáveis. Deliberadamente menos do que a Task tem: o histórico, o
 *  id e o fluxo não se editam à mão. */
type Draft = {
  description: string;
  type: string;
  assignee: string;
  priority: Task["priority"];
  status: Task["status"];
  startDate: string;
  deadline: string;
  progress: number;
  notes: string;
};

const TYPES = ["Despacho/Tratamento", "Assinatura Digital", "Aprovação"];

export default function TarefaEditarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const router = useRouter();
  const { toast } = useUi();
  const { tasks, hydrated, updateTask } = useTasks();
  const { workflows } = useWorkflows();

  const task = tasks.find((item) => item.id === id);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);

  // O formulário só é semeado quando a tarefa chega do armazenamento. Sem esta
  // guarda, os campos ficariam presos aos valores do primeiro render (os do
  // seed) mesmo depois de o localStorage hidratar com dados diferentes.
  useEffect(() => {
    if (!task || draft) return;

    // Semeia o formulário uma única vez, quando a tarefa chega do
    // armazenamento. Não há cascata: a guarda acima impede nova execução.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft({
      description: task.description,
      type: task.type,
      assignee: task.assignee ?? "",
      priority: task.priority,
      status: task.status,
      startDate: task.startDate,
      deadline: task.deadline,
      progress: task.progress ?? (task.status === "Concluído" ? 100 : 0),
      notes: task.notes ?? "",
    });
  }, [task, draft]);

  const workflow = task?.workflowId
    ? workflows.find((item) => item.id === task.workflowId)
    : undefined;

  /** O que mudou face ao guardado — alimenta o aviso e o registo no histórico. */
  const changes = useMemo(() => {
    if (!task || !draft) return [] as string[];

    const diff: string[] = [];
    if (draft.description !== task.description) diff.push("descrição");
    if (draft.type !== task.type) diff.push("tipo");
    if (draft.assignee !== (task.assignee ?? "")) diff.push("responsável");
    if (draft.priority !== task.priority) diff.push("prioridade");
    if (draft.status !== task.status) diff.push("estado");
    if (draft.startDate !== task.startDate) diff.push("início");
    if (draft.deadline !== task.deadline) diff.push("prazo");
    if (draft.progress !== (task.progress ?? 0)) diff.push("progresso");
    if (draft.notes !== (task.notes ?? "")) diff.push("notas");

    return diff;
  }, [task, draft]);

  const isValid = Boolean(draft && draft.description.trim().length >= 3);

  if (!hydrated || (task && !draft)) {
    return (
      <section className="grid min-h-full place-items-center bg-surface p-6">
        <Loader2 className="h-5 w-5 animate-spin text-muted" />
        <span className="sr-only">A carregar o formulário…</span>
      </section>
    );
  }

  if (!task || !draft) {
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
            description={`Não é possível editar o identificador "${id}".`}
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

  const save = () => {
    if (!isValid || changes.length === 0) return;

    setSaving(true);

    updateTask(
      task.id,
      {
        description: draft.description.trim(),
        type: draft.type,
        assignee: draft.assignee.trim() || undefined,
        priority: draft.priority,
        status: draft.status,
        startDate: draft.startDate,
        deadline: draft.deadline,
        // Concluir pelo formulário fecha a tarefa por inteiro, tal como o botão
        // "Concluir" faria — senão ficaria "Concluído" com 40% de progresso.
        progress: draft.status === "Concluído" ? 100 : draft.progress,
        dueDate:
          draft.status === "Concluído" && task.status !== "Concluído"
            ? new Intl.DateTimeFormat("pt-PT", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              }).format(new Date())
            : task.dueDate,
        notes: draft.notes.trim() || undefined,
      },
      {
        actor: currentUser.name,
        action: "editou a tarefa",
        detail: `Alterou: ${changes.join(", ")}`,
      },
    );

    toast("Alterações guardadas");
    router.push(`/tarefas/${task.id}`);
  };

  return (
    <FadeIn>
      <section className="min-h-full bg-surface p-3 md:p-4">
        <PageHeader
          crumbs={[
            { label: "Tarefas", href: "/tarefas" },
            ...(workflow
              ? [{ label: workflow.name, href: `/fluxos/${workflow.id}` }]
              : []),
            { label: task.description, href: `/tarefas/${task.id}` },
            { label: "Editar" },
          ]}
          eyebrow="Fluxos de trabalho"
          title="Editar tarefa"
          meta={
            changes.length > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-brand">
                <TriangleAlert className="h-3.5 w-3.5" />
                {changes.length} alteração{changes.length === 1 ? "" : "ões"} por
                guardar
              </span>
            ) : (
              <span>Sem alterações por guardar.</span>
            )
          }
          actions={
            <>
              <Link href={`/tarefas/${task.id}`}>
                <Button variant="secondary">
                  <X className="h-4 w-4" />
                  Cancelar
                </Button>
              </Link>
              <Button onClick={save} disabled={!isValid || changes.length === 0 || saving}>
                <Save className="h-4 w-4" />
                Guardar alterações
              </Button>
            </>
          }
        />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          className="grid items-start gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
        >
          {/* Conteúdo -------------------------------------------------------- */}
          <div className="space-y-3">
            <div className="rounded-xl border border-line bg-canvas/60 p-4">
              <Field
                label="Descrição"
                required
                error={
                  draft.description.trim().length > 0 &&
                  draft.description.trim().length < 3
                    ? "A descrição tem de ter pelo menos 3 caracteres."
                    : undefined
                }
              >
                {(fieldId) => (
                  <input
                    id={fieldId}
                    value={draft.description}
                    onChange={(e) =>
                      setDraft({ ...draft, description: e.target.value })
                    }
                    maxLength={160}
                    className={cn(
                      "h-11 w-full rounded-lg border bg-surface px-3 text-sm text-ink outline-none transition",
                      "placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/15",
                      draft.description.trim().length > 0 &&
                        draft.description.trim().length < 3
                        ? "border-danger"
                        : "border-line hover:border-brand/40",
                    )}
                  />
                )}
              </Field>

              <div className="mt-3">
                <Field label="Notas" hint="Contexto, pendências, o que falta fazer.">
                  {(fieldId) => (
                    <textarea
                      id={fieldId}
                      value={draft.notes}
                      onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                      rows={5}
                      className="w-full resize-y rounded-lg border border-line bg-surface p-3 text-sm text-ink outline-none transition placeholder:text-muted hover:border-brand/40 focus:border-brand focus:ring-4 focus:ring-brand/15"
                    />
                  )}
                </Field>
              </div>
            </div>

            <div className="rounded-xl border border-line p-4">
              <h2 className="mb-3 text-sm font-semibold text-ink">Datas</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Início" hint="Formato dd/mm/aaaa">
                  {(fieldId) => (
                    <input
                      id={fieldId}
                      value={draft.startDate}
                      onChange={(e) =>
                        setDraft({ ...draft, startDate: e.target.value })
                      }
                      placeholder="dd/mm/aaaa"
                      className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink outline-none transition placeholder:text-muted hover:border-brand/40 focus:border-brand focus:ring-4 focus:ring-brand/15"
                    />
                  )}
                </Field>

                <Field label="Prazo" hint="Use “Sem data” quando não houver prazo.">
                  {(fieldId) => (
                    <input
                      id={fieldId}
                      value={draft.deadline}
                      onChange={(e) => setDraft({ ...draft, deadline: e.target.value })}
                      placeholder="dd/mm/aaaa"
                      className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink outline-none transition placeholder:text-muted hover:border-brand/40 focus:border-brand focus:ring-4 focus:ring-brand/15"
                    />
                  )}
                </Field>
              </div>
            </div>
          </div>

          {/* Classificação ---------------------------------------------------- */}
          <div className="space-y-3">
            <div className="rounded-xl border border-line p-4">
              <h2 className="mb-3 text-sm font-semibold text-ink">Classificação</h2>

              <div className="space-y-3">
                <Select
                  label="Tipo"
                  value={draft.type}
                  onChange={(e) => setDraft({ ...draft, type: e.target.value })}
                >
                  {TYPES.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </Select>

                <Select
                  label="Responsável"
                  value={draft.assignee}
                  onChange={(e) => setDraft({ ...draft, assignee: e.target.value })}
                >
                  <option value="">Sem responsável</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.name}>
                      {member.name}
                    </option>
                  ))}
                </Select>

                <Select
                  label="Prioridade"
                  value={draft.priority}
                  onChange={(e) =>
                    setDraft({ ...draft, priority: e.target.value as Task["priority"] })
                  }
                >
                  <option>Alta</option>
                  <option>Média</option>
                  <option>Baixa</option>
                </Select>

                <Select
                  label="Estado"
                  value={draft.status}
                  onChange={(e) =>
                    setDraft({ ...draft, status: e.target.value as Task["status"] })
                  }
                  hint={
                    draft.status === "Concluído"
                      ? "Ao guardar, o progresso passa a 100% e fica registada a data de conclusão."
                      : undefined
                  }
                >
                  <option>Ativo</option>
                  <option>Concluído</option>
                </Select>

                <Field label={`Progresso — ${draft.progress}%`}>
                  {(fieldId) => (
                    <input
                      id={fieldId}
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={draft.progress}
                      disabled={draft.status === "Concluído"}
                      onChange={(e) =>
                        setDraft({ ...draft, progress: Number(e.target.value) })
                      }
                      className="w-full accent-[var(--brand)] disabled:opacity-50"
                    />
                  )}
                </Field>
              </div>
            </div>

            {changes.length > 0 && (
              <div className="rounded-xl border border-brand/30 bg-accent-soft/60 p-4">
                <h2 className="text-sm font-semibold text-ink">Por guardar</h2>
                <p className="mt-1 text-xs text-ink-soft">
                  Campos alterados: {changes.join(", ")}.
                </p>
                <p className="mt-2 text-xs text-muted">
                  A alteração fica registada no histórico da tarefa.
                </p>
              </div>
            )}
          </div>

          {/* Permite submeter com Enter sem duplicar o botão visível. */}
          <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
        </form>
      </section>
    </FadeIn>
  );
}

function Field({
  label,
  hint,
  error,
  required,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: (id: string) => React.ReactNode;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <div className="block w-full">
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-muted">
        {label}
        {required && (
          <span className="ml-0.5 text-danger" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {children(id)}

      {error ? (
        <span className="mt-1 block text-xs text-danger" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-muted">{hint}</span>
      ) : null}
    </div>
  );
}
