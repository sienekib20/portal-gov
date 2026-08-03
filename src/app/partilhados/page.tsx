"use client";

import { FileCard } from "@/components/files/FileCard";
import { Toolbar } from "@/components/files/Toolbar";
import { FadeIn, Stagger, StaggerItem } from "@/components/motion/FadeIn";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { TableFilterBar } from "@/components/ui/TableFilterBar";
import { usePersistedState } from "@/hooks/usePersistedState";
import { dassiFiles, sharedFolders, type FileItem } from "@/lib/data";
import { ArrowLeft } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

const folderFiles: Record<string, FileItem[]> = {
  DASSI: dassiFiles,
  "Assinaturas 2026": [
    {
      id: "a1",
      name: "Lista assinaturas Q1.pdf",
      type: "pdf",
      modified: "Modificado há 3 semanas",
      author: "altair.fonseca@ima.gov.ao",
      size: "420 KB",
      description: "Documentos para assinatura",
      tags: ["oficial"],
      likes: 2,
      comments: 0,
    },
  ],
  Logotipos: [
    {
      id: "l1",
      name: "Logo gov.ao.svg",
      type: "image",
      modified: "Modificado há 5 meses",
      author: "sienekib@ima.gov.ao",
      size: "86 KB",
      description: "Identidade visual",
      tags: ["design"],
      likes: 12,
      comments: 3,
      favorite: true,
    },
  ],
};

function PartilhadosContent() {
  const searchParams = useSearchParams();
  const [activeFolder, setActiveFolder] = usePersistedState(
    "sidebar:files:activeFolder",
    "",
  );
  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState("Todos");
  const [sort, setSort] = useState("Nome");

  useEffect(() => {
    const pasta = searchParams.get("pasta");
    if (pasta) setActiveFolder(pasta);
  }, [searchParams, setActiveFolder]);

  const inFolder = Boolean(activeFolder);
  const source: FileItem[] = inFolder
    ? (folderFiles[activeFolder] ?? [])
    : sharedFolders;

  const items = useMemo(() => {
    let list = [...source];
    if (q.trim()) {
      list = list.filter((i) =>
        i.name.toLowerCase().includes(q.trim().toLowerCase()),
      );
    }
    if (typeFilter !== "Todos") {
      list = list.filter((i) =>
        typeFilter === "Pastas" ? i.type === "folder" : i.type !== "folder",
      );
    }
    list.sort((a, b) => {
      if (sort === "Data") return a.modified.localeCompare(b.modified);
      if (sort === "Tipo") return a.type.localeCompare(b.type);
      return a.name.localeCompare(b.name);
    });
    return list;
  }, [source, q, typeFilter, sort]);

  const openFolder = (name: string) => {
    setActiveFolder(name);
    setQ("");
  };

  return (
    <FadeIn>
      <div className="min-h-full bg-surface">
        <Toolbar
          title={inFolder ? activeFolder : "Ficheiros partilhados"}
          breadcrumbs={
            inFolder
              ? ["Biblioteca", "Ficheiros partilhados", activeFolder]
              : ["Biblioteca", "Ficheiros partilhados"]
          }
        />

        <div className="space-y-3 border-b border-line px-3 py-3 md:px-4">
          <div className="flex flex-wrap items-center gap-2">
            {inFolder && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setActiveFolder("")}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Voltar
              </Button>
            )}
            <Badge tone="brand">{items.length} itens</Badge>
            {!inFolder && (
              <Button size="sm" onClick={() => openFolder("DASSI")}>
                Abrir DASSI
              </Button>
            )}
          </div>

          <TableFilterBar
            query={q}
            onQueryChange={setQ}
            placeholder="Filtrar nesta vista…"
            className="lg:grid-cols-[minmax(0,1.6fr)_repeat(2,minmax(0,1fr))]"
          >
            <Select
              label="Tipo"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option>Todos</option>
              <option>Pastas</option>
              <option>Ficheiros</option>
            </Select>
            <Select
              label="Ordenar"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option>Nome</option>
              <option>Data</option>
              <option>Tipo</option>
            </Select>
          </TableFilterBar>
        </div>

        {items.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <p className="text-xl font-bold text-ink">Nada para mostrar</p>
            <p className="mt-1 text-sm text-muted">
              Ajuste os filtros ou abra outra pasta na árvore.
            </p>
            <Button
              className="mt-4"
              variant="secondary"
              onClick={() => {
                setQ("");
                setTypeFilter("Todos");
                setActiveFolder("");
              }}
            >
              Ver todas as pastas
            </Button>
          </div>
        ) : (
          <Stagger>
            {items.map((item) => (
              <StaggerItem key={item.id}>
                <FileCard
                  item={item}
                  shared={item.type === "folder" || inFolder}
                  selectable={item.type !== "folder"}
                  onOpenFolder={openFolder}
                />
              </StaggerItem>
            ))}
          </Stagger>
        )}

        <div className="flex items-center justify-between border-t border-line px-4 py-2 text-xs text-muted">
          <span>
            {items.length === 0
              ? "0 – 0 de 0"
              : `1 – ${items.length} de ${items.length}`}
          </span>
          <span>Clique num ficheiro para pré-visualizar de imediato</span>
        </div>
      </div>
    </FadeIn>
  );
}

export default function PartilhadosPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-surface p-4 text-sm text-muted">
          A carregar partilhados…
        </div>
      }
    >
      <PartilhadosContent />
    </Suspense>
  );
}
