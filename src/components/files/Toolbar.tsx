"use client";

import { useUi } from "@/components/providers/UiProvider";
import { Button } from "@/components/ui/Button";
import {
  ArrowUpDown,
  ChevronDown,
  LayoutGrid,
  List,
  Plus,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";

export function Toolbar({
  title,
  breadcrumbs,
}: {
  title?: string;
  breadcrumbs?: string[];
}) {
  const { toast, openCreateFolder } = useUi();
  const [view, setView] = useState<"list" | "grid">("list");
  const [sort, setSort] = useState<"Nome" | "Data" | "Tipo">("Nome");
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-3 border-b border-line bg-surface px-3 py-3 md:px-4">
      <input
        ref={fileRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          const n = e.target.files?.length ?? 0;
          if (n) toast(`${n} ficheiro(s) seleccionado(s)`);
        }}
      />

      {(title || breadcrumbs) && (
        <div>
          {breadcrumbs && (
            <p className="mb-0.5 text-xs text-muted">{breadcrumbs.join(" › ")}</p>
          )}
          {title && (
            <h1 className="text-lg font-bold text-ink sm:text-xl">{title}</h1>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => toast("Modo de selecção activado")}
        >
          Selecionar
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </Button>
        <Button variant="secondary" size="sm" onClick={() => openCreateFolder()}>
          <Plus className="h-3.5 w-3.5" />
          Criar...
        </Button>
        <Button size="sm" onClick={() => fileRef.current?.click()}>
          <Upload className="h-3.5 w-3.5" />
          Carregar
        </Button>

        <div className="ml-auto flex items-center gap-1.5">
          <div className="flex rounded-md border border-line bg-canvas p-0.5">
            <button
              onClick={() => setView("list")}
              className={`rounded p-1.5 ${view === "list" ? "bg-surface text-brand shadow-sm" : "text-muted"}`}
              aria-label="Vista lista"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                setView("grid");
                toast("Vista grelha");
              }}
              className={`rounded p-1.5 ${view === "grid" ? "bg-surface text-brand shadow-sm" : "text-muted"}`}
              aria-label="Vista grelha"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const next =
                sort === "Nome" ? "Data" : sort === "Data" ? "Tipo" : "Nome";
              setSort(next);
              toast(`Ordenar por ${next}`);
            }}
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            {sort}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => toast("Opções da biblioteca")}
          >
            Opções
          </Button>
        </div>
      </div>
    </div>
  );
}
