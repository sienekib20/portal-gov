"use client";

import { FadeIn } from "@/components/motion/FadeIn";
import { useUi } from "@/components/providers/UiProvider";
import { StartWorkflowModal } from "@/components/tarefas/StartWorkflowModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { TableFilterBar } from "@/components/ui/TableFilterBar";
import { usePersistedState } from "@/hooks/usePersistedState";
import { type Workflow } from "@/lib/data";
import { useWorkflows } from "@/lib/store";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
  Eye,
  FilterX,
  MoreHorizontal,
  Play,
  Workflow as WorkflowIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";

function FluxosContent() {
  const { toast } = useUi();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [persisted, setPersisted] = usePersistedState(
    "sidebar:fluxos:active",
    "Ativo",
  );
  const active = searchParams.get("f") || persisted;
  // Store partilhado: o detalhe do fluxo lê a mesma lista.
  const { workflows: items, setWorkflows: setItems } = useWorkflows();
  const [q, setQ] = useState("");
  const [priority, setPriority] = useState("Todas");
  const [status, setStatus] = useState("Todos");
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [startOpen, setStartOpen] = useState(false);

  const list = useMemo(() => {
    return items.filter((w) => {
      if (active === "Concluído") {
        if (w.status !== "Concluído") return false;
      } else if (active === "Ativo") {
        if (w.status === "Concluído") return false;
      } else if (active === "Alta" || active === "Média" || active === "Baixa") {
        if (w.priority !== active) return false;
      } else if (active === "Despacho/Tratamento") {
        if (w.type !== active) return false;
      } else if (active === "Amanhã" || active === "Sem data") {
        if (w.deadline !== active) return false;
      }

      if (status !== "Todos" && w.status !== status) return false;
      if (priority !== "Todas" && w.priority !== priority) return false;
      if (q.trim() && !w.name.toLowerCase().includes(q.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [items, active, q, priority, status]);

  const clear = () => {
    setPersisted("Ativo");
    setQ("");
    setPriority("Todas");
    setStatus("Todos");
    setSelected([]);
    toast("Filtros limpos");
  };

  const hasFilters =
    q.trim() || priority !== "Todas" || status !== "Todos" || active !== "Ativo";

  return (
    <FadeIn>
      <section className="min-h-full bg-surface p-3 md:p-4">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Gestão de processos
            </p>
            <h1 className="text-2xl font-bold text-ink md:text-3xl">
              Fluxos de trabalho que iniciei
            </h1>
            <p className="mt-1 text-sm text-muted">
              Vista: <span className="font-medium text-brand">{active}</span>
              {" · "}
              {list.length} resultado{list.length === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {hasFilters && (
              <Button variant="secondary" onClick={clear}>
                <FilterX className="h-4 w-4" />
                Limpar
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
          placeholder="Filtrar fluxos…"
          className="mb-3"
        >
          <Select
            label="Estado"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option>Todos</option>
            <option>Ativo</option>
            <option>Concluído</option>
            <option>Atrasado</option>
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
          <div className="hidden lg:block" />
        </TableFilterBar>

        <div className="mb-3 flex items-center gap-2">
          <WorkflowIcon className="h-4 w-4 text-brand" />
          <h2 className="text-sm font-semibold text-ink">Resultados</h2>
          <Badge tone="brand">{list.length}</Badge>
        </div>

        <div className="overflow-hidden rounded-xl border border-line">
          <div className="overflow-x-auto">
            <div className="min-w-[760px]">
              <div className="grid grid-cols-[40px_1.4fr_1fr_0.8fr_0.8fr_0.7fr_0.7fr_72px] items-center gap-2 border-b border-line bg-canvas px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
                <span />
                <span>Nome</span>
                <span>Tipo</span>
                <span>Início</span>
                <span>Prazo</span>
                <span>Prioridade</span>
                <span>Estado</span>
                <span className="text-right">Acções</span>
              </div>

              {list.length === 0 ? (
                <div className="px-4 py-14 text-center">
                  <p className="text-xl font-bold text-ink">Não há fluxos</p>
                  <p className="mx-auto mt-1 max-w-md text-sm text-muted">
                    Ajuste os filtros da tabela ou da árvore à esquerda.
                  </p>
                  <Button className="mt-4" variant="secondary" onClick={clear}>
                    Mostrar activos
                  </Button>
                </div>
              ) : (
                list.map((flow, index) => {
                  const isSelected = selected.includes(flow.id);
                  const isHovered = hovered === flow.id;
                  return (
                    <motion.div
                      key={flow.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      onMouseEnter={() => setHovered(flow.id)}
                      onMouseLeave={() => setHovered(null)}
                      className={cn(
                        "group grid grid-cols-[40px_1.4fr_1fr_0.8fr_0.8fr_0.7fr_0.7fr_72px] items-center gap-2 border-b border-line px-3 py-3 transition",
                        isSelected
                          ? "bg-accent-soft"
                          : "hover:bg-accent-soft/45",
                      )}
                    >
                      <label className="grid place-items-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() =>
                            setSelected((prev) =>
                              prev.includes(flow.id)
                                ? prev.filter((id) => id !== flow.id)
                                : [...prev, flow.id],
                            )
                          }
                          className="h-4 w-4 accent-[var(--brand)]"
                        />
                      </label>
                      <Link
                        href={`/fluxos/${flow.id}`}
                        className="min-w-0 text-left"
                      >
                        <p className="truncate font-medium text-ink transition group-hover:text-brand">
                          {flow.name}
                        </p>
                        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-canvas">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{
                              width:
                                flow.priority === "Alta"
                                  ? "72%"
                                  : flow.priority === "Média"
                                    ? "48%"
                                    : "28%",
                            }}
                            transition={{ duration: 0.5 }}
                            className="h-full rounded-full bg-brand"
                          />
                        </div>
                      </Link>
                      <p className="truncate text-sm text-ink-soft">{flow.type}</p>
                      <p className="text-sm text-muted">{flow.started}</p>
                      <p className="text-sm text-ink-soft">{flow.deadline}</p>
                      <div>
                        <Badge
                          tone={
                            flow.priority === "Alta"
                              ? "accent"
                              : flow.priority === "Média"
                                ? "brand"
                                : "muted"
                          }
                        >
                          {flow.priority}
                        </Badge>
                      </div>
                      <div>
                        <Badge
                          tone={
                            flow.status === "Concluído"
                              ? "success"
                              : flow.status === "Atrasado"
                                ? "accent"
                                : "teal"
                          }
                        >
                          {flow.status}
                        </Badge>
                      </div>
                      <div className="flex justify-end gap-1">
                        <AnimatePresence>
                          {(isHovered || isSelected) && (
                            <motion.div
                              initial={{ opacity: 0, x: 6 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 6 }}
                              className="flex gap-1"
                            >
                              <IconBtn
                                label="Ver detalhe"
                                onClick={() => router.push(`/fluxos/${flow.id}`)}
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </IconBtn>
                              <IconBtn
                                label="Mais"
                                onClick={() => toast("Opções do fluxo")}
                              >
                                <MoreHorizontal className="h-3.5 w-3.5" />
                              </IconBtn>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-muted">
          <span>
            {list.length === 0
              ? "0 – 0 de 0"
              : `1 – ${list.length} de ${list.length}`}
          </span>
          {selected.length > 0 && (
            <span className="rounded-full bg-accent-soft px-2.5 py-1 text-brand">
              {selected.length} seleccionado{selected.length > 1 ? "s" : ""}
            </span>
          )}
        </div>
      </section>

      <StartWorkflowModal
        open={startOpen}
        onClose={() => setStartOpen(false)}
        onStart={({ type, description, priority: p }) => {
          const created: Workflow = {
            id: `w-${Date.now()}`,
            name: description,
            type,
            started: "Hoje",
            deadline: "Sem data",
            priority: p as Workflow["priority"],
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
      onClick={onClick}
      className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-surface text-ink-soft shadow-sm transition hover:border-brand/30 hover:text-brand"
    >
      {children}
    </button>
  );
}

export default function FluxosPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-surface p-4 text-sm text-muted">A carregar fluxos…</div>
      }
    >
      <FluxosContent />
    </Suspense>
  );
}
