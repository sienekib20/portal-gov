"use client";

import { useUi } from "@/components/providers/UiProvider";
import { Button } from "@/components/ui/Button";
import type { FileItem } from "@/lib/data";
import { getDocumentContent, type DocumentContent } from "@/lib/documentContent";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  Minus,
  Plus,
  Printer,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";

export function DocumentViewer({
  item,
  open,
  onClose,
}: {
  item: FileItem | null;
  open: boolean;
  onClose: () => void;
}) {
  const { toast } = useUi();
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(1);
  const content = useMemo(
    () => (item ? getDocumentContent(item) : null),
    [item],
  );
  const pages = item?.type === "pdf" ? 2 : 1;

  useEffect(() => {
    if (!open) return;
    setZoom(100);
    setPage(1);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && item && content && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col"
          style={{ background: "#1b2229" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <header
            className="flex h-12 shrink-0 items-center gap-2 border-b px-3 text-white"
            style={{ background: "#222a33", borderColor: "rgba(255,255,255,0.1)" }}
          >
            <button
              type="button"
              onClick={onClose}
              className="grid h-8 w-8 place-items-center rounded-md text-white/80 transition hover:bg-white/10 hover:text-white"
              aria-label="Fechar"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{item.name}</p>
              <p className="truncate text-[11px] text-white/55">
                {item.type.toUpperCase()} · {item.size || "—"} · {item.author}
              </p>
            </div>
            <div className="hidden items-center gap-1 sm:flex">
              <ZoomBtn
                onClick={() => setZoom((z) => Math.max(75, z - 10))}
                label="Reduzir"
              >
                <Minus className="h-3.5 w-3.5" />
              </ZoomBtn>
              <span className="min-w-12 text-center text-xs text-white/70">
                {zoom}%
              </span>
              <ZoomBtn
                onClick={() => setZoom((z) => Math.min(150, z + 10))}
                label="Aumentar"
              >
                <Plus className="h-3.5 w-3.5" />
              </ZoomBtn>
            </div>
            {pages > 1 ? (
              <div className="hidden items-center gap-1 md:flex">
                <ZoomBtn
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  label="Anterior"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </ZoomBtn>
                <span className="text-xs text-white/70">
                  {page} / {pages}
                </span>
                <ZoomBtn
                  onClick={() => setPage((p) => Math.min(pages, p + 1))}
                  label="Seguinte"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </ZoomBtn>
              </div>
            ) : null}
            <Button
              size="sm"
              variant="secondary"
              className="h-8 border-white/15 bg-white/10 text-white hover:bg-white/15"
              onClick={() => toast(`Download · ${item.name}`)}
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Descarregar</span>
            </Button>
            <Button
              size="sm"
              className="h-8"
              onClick={() => toast("Impressão (demo)")}
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Imprimir</span>
            </Button>
          </header>

          <div
            className="min-h-0 flex-1 overflow-auto px-3 py-6 sm:px-6"
            style={{ background: "#2a323c" }}
          >
            <motion.div
              key={`${item.id}-${page}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="mx-auto origin-top"
              style={{
                width: item.type === "xlsx" ? "min(960px, 100%)" : "min(794px, 100%)",
                transform: `scale(${zoom / 100})`,
              }}
            >
              {item.type === "xlsx" ? (
                <SpreadsheetView content={content} />
              ) : item.type === "image" ? (
                <ImageView item={item} />
              ) : (
                <PageView
                  content={content}
                  kind={item.type === "pdf" ? "pdf" : "docx"}
                  page={page}
                />
              )}
            </motion.div>
          </div>

          <footer
            className="flex h-9 shrink-0 items-center justify-between border-t px-3 text-[11px] text-white/55"
            style={{ background: "#222a33", borderColor: "rgba(255,255,255,0.1)" }}
          >
            <span>Documento aberto · leitura directa</span>
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="h-3 w-3" />
              Esc para fechar
            </span>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ZoomBtn({
  children,
  onClick,
  label,
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-7 w-7 place-items-center rounded-md text-white/75 transition hover:bg-white/10 hover:text-white"
    >
      {children}
    </button>
  );
}

function PageView({
  content,
  kind,
  page,
}: {
  content: DocumentContent;
  kind: "pdf" | "docx";
  page: number;
}) {
  const split = kind === "pdf" && content.sections.length > 2;
  const mid = Math.ceil(content.sections.length / 2);
  const sections = !split
    ? content.sections
    : page === 1
      ? content.sections.slice(0, mid)
      : content.sections.slice(mid);

  return (
    <article
      className={cn(
        "min-h-[1000px] bg-white px-10 py-12 text-neutral-900 shadow-2xl sm:px-14",
        kind === "pdf" ? "rounded-sm" : "rounded-sm",
      )}
    >
      <div className="mb-8 border-b border-neutral-200 pb-5">
        {kind === "pdf" ? (
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand">
            Documento PDF
          </p>
        ) : null}
        <h1 className="text-[26px] font-semibold leading-tight tracking-tight">
          {content.title}
        </h1>
        {content.subtitle ? (
          <p className="mt-2 text-[15px] text-neutral-600">{content.subtitle}</p>
        ) : null}
        {content.meta ? (
          <p className="mt-1 text-xs text-neutral-400">{content.meta}</p>
        ) : null}
      </div>

      <div className="space-y-6 text-[14.5px] leading-7">
        {sections.map((section, i) => (
          <section key={`${section.heading ?? "s"}-${i}`}>
            {section.heading ? (
              <h2 className="mb-2 text-[16px] font-semibold text-neutral-900">
                {section.heading}
              </h2>
            ) : null}
            {section.paragraphs?.map((p) => (
              <p key={p} className="mb-2 text-justify text-neutral-700">
                {p}
              </p>
            ))}
            {section.bullets ? (
              <ul className="mb-2 list-disc space-y-1 pl-5 text-neutral-700">
                {section.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            ) : null}
            {section.table ? (
              <div className="mt-3 overflow-hidden rounded-md border border-neutral-200">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead className="bg-neutral-100">
                    <tr>
                      {section.table.headers.map((h) => (
                        <th
                          key={h}
                          className="border-b border-neutral-200 px-3 py-2 font-semibold text-neutral-900"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row, ri) => (
                      <tr key={ri} className="odd:bg-white even:bg-neutral-50">
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className="border-b border-neutral-100 px-3 py-2 text-neutral-700"
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </section>
        ))}
      </div>

      <div className="mt-16 flex items-center justify-between border-t border-neutral-200 pt-4 text-[11px] text-neutral-400">
        <span>Portal Doc · gov.ao</span>
        <span>Página {page}</span>
      </div>
    </article>
  );
}

function SpreadsheetView({ content }: { content: DocumentContent }) {
  const table = content.sections.find((s) => s.table)?.table;
  if (!table) return null;

  return (
    <div className="overflow-hidden rounded-md border border-neutral-300 bg-white shadow-2xl">
      <div className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-100 px-3 py-2">
        <span className="rounded bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white">
          XLSX
        </span>
        <p className="text-sm font-medium text-neutral-800">{content.title}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr>
              <th className="w-10 border border-neutral-200 bg-neutral-100 px-2 py-1.5 text-center text-[11px] text-neutral-500" />
              {table.headers.map((h, i) => (
                <th
                  key={h}
                  className="border border-neutral-200 bg-neutral-100 px-3 py-1.5 text-left font-semibold text-neutral-900"
                >
                  <span className="mr-2 text-[10px] text-neutral-400">
                    {String.fromCharCode(65 + i)}
                  </span>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, ri) => (
              <tr key={ri}>
                <td className="border border-neutral-200 bg-neutral-50 px-2 py-1.5 text-center text-[11px] text-neutral-500">
                  {ri + 1}
                </td>
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    className="border border-neutral-200 px-3 py-1.5 text-neutral-800"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ImageView({ item }: { item: FileItem }) {
  return (
    <div className="overflow-hidden rounded-md bg-white p-6 shadow-2xl">
      <div className="grid min-h-[420px] place-items-center rounded-lg bg-gradient-to-br from-sky-50 via-white to-neutral-100">
        <div className="text-center">
          <div className="mx-auto mb-4 grid h-40 w-40 place-items-center rounded-2xl border border-sky-100 bg-white shadow-sm">
            <div className="h-20 w-20 rounded-xl bg-gradient-to-br from-brand to-sky-300" />
          </div>
          <p className="text-base font-semibold text-neutral-900">{item.name}</p>
          <p className="mt-1 text-sm text-neutral-500">
            {item.description || "Imagem"} · {item.size}
          </p>
        </div>
      </div>
    </div>
  );
}
