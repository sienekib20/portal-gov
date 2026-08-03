"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { Task } from "@/lib/data";
import { CheckCircle2, Clock3, Flag, Play, type LucideIcon } from "lucide-react";

export function TaskDetailModal({
  task,
  open,
  onClose,
  onComplete,
  onOpenFlow,
}: {
  task: Task | null;
  open: boolean;
  onClose: () => void;
  onComplete: (id: string) => void;
  onOpenFlow: (id: string) => void;
}) {
  if (!task) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Detalhe da tarefa"
      description="Acompanhe estado, prazo e acções disponíveis."
      className="max-w-lg"
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-line bg-canvas/70 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-base font-semibold text-ink">{task.description}</h3>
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
          <p className="mt-2 text-sm text-muted">{task.type}</p>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <Info
            icon={CheckCircle2}
            label="Estado"
            value={task.status}
          />
          <Info icon={Flag} label="Prioridade" value={task.priority} />
          <Info icon={Clock3} label="Início" value={task.startDate} />
          <Info icon={Clock3} label="Prazo" value={task.deadline} />
          <Info icon={Clock3} label="Conclusão" value={task.dueDate} />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Fechar
        </Button>
        {task.status !== "Concluído" && (
          <Button variant="secondary" onClick={() => onComplete(task.id)}>
            <CheckCircle2 className="h-4 w-4" />
            Concluir
          </Button>
        )}
        <Button onClick={() => onOpenFlow(task.id)}>
          <Play className="h-4 w-4" />
          Abrir fluxo
        </Button>
      </div>
    </Modal>
  );
}

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-line px-3 py-2.5">
      <div className="mb-1 flex items-center gap-1.5 text-xs text-muted">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <p className="text-sm font-medium text-ink">{value}</p>
    </div>
  );
}
