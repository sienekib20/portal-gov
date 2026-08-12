"use client";

import { usePersistedState } from "@/hooks/usePersistedState";
import {
  tasks as seedTasks,
  workflows as seedWorkflows,
  type Task,
  type TaskEvent,
  type Workflow,
} from "@/lib/data";
import { useCallback } from "react";

/**
 * Estado partilhado de tarefas e fluxos.
 *
 * Até aqui cada página guardava a sua própria cópia em `useState`, semeada a
 * partir de `lib/data.ts`. Isso funcionava enquanto tudo vivia num ecrã só —
 * mas com detalhe e edição em rotas próprias, concluir uma tarefa e voltar
 * atrás perderia a alteração.
 *
 * O `usePersistedState` já grava em localStorage e avisa os outros componentes
 * por evento, por isso serve de store sem ser preciso um contexto novo: dois
 * ecrãs que leiam a mesma chave veem sempre o mesmo.
 *
 * A chave leva versão porque o modelo cresceu — assim uma cópia antiga guardada
 * no browser não reaparece sem os campos novos.
 */

const TASKS_KEY = "portal:tasks:v1";
const WORKFLOWS_KEY = "portal:workflows:v1";

export function useTasks() {
  const [tasks, setTasks, hydrated] = usePersistedState<Task[]>(TASKS_KEY, seedTasks);

  /** Aplica uma alteração a uma tarefa e regista-a no histórico. */
  const updateTask = useCallback(
    (id: string, patch: Partial<Task>, event?: Omit<TaskEvent, "id" | "at">) => {
      setTasks((current) =>
        current.map((task) => {
          if (task.id !== id) return task;

          const next: Task = { ...task, ...patch };

          if (event) {
            next.history = [
              ...(task.history ?? []),
              { ...event, id: `${id}-${Date.now()}`, at: nowStamp() },
            ];
          }

          return next;
        }),
      );
    },
    [setTasks],
  );

  const completeTask = useCallback(
    (id: string, actor: string) => {
      updateTask(
        id,
        { status: "Concluído", progress: 100, dueDate: todayStamp() },
        { actor, action: "concluiu a tarefa" },
      );
    },
    [updateTask],
  );

  const reopenTask = useCallback(
    (id: string, actor: string) => {
      updateTask(
        id,
        { status: "Ativo", dueDate: "—" },
        { actor, action: "reabriu a tarefa" },
      );
    },
    [updateTask],
  );

  return { tasks, setTasks, hydrated, updateTask, completeTask, reopenTask };
}

export function useWorkflows() {
  const [workflows, setWorkflows, hydrated] = usePersistedState<Workflow[]>(
    WORKFLOWS_KEY,
    seedWorkflows,
  );

  return { workflows, setWorkflows, hydrated };
}

// ---------------------------------------------------------------------------
//  Derivações — funções puras, para poderem ser usadas em qualquer sítio
// ---------------------------------------------------------------------------

export function tasksOfWorkflow(tasks: Task[], workflowId: string): Task[] {
  return tasks.filter((task) => task.workflowId === workflowId);
}

/**
 * Progresso de um fluxo calculado a partir das suas tarefas, não guardado.
 * Guardá-lo obrigaria a mantê-lo em sincronia a cada alteração de tarefa — e
 * mais tarde ou mais cedo ficaria errado.
 */
export function workflowProgress(tasks: Task[], workflowId: string): number {
  const list = tasksOfWorkflow(tasks, workflowId);

  if (list.length === 0) return 0;

  const done = list.filter((task) => task.status === "Concluído").length;

  return Math.round((done / list.length) * 100);
}

/** Data de hoje em dd/mm/aaaa, o formato usado em todo o portal. */
export function todayStamp(): string {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date());
}

function nowStamp(): string {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(new Date())
    .replace(",", "");
}
