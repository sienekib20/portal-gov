"use client";

import { useUi } from "@/components/providers/UiProvider";
import { searchAll, trendingSearches, type SearchHit } from "@/lib/search";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock3,
  FileText,
  FolderOpen,
  Globe2,
  ListTodo,
  Search,
  Sparkles,
  TrendingUp,
  UserRound,
  Workflow,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

const typeIcon = {
  ficheiro: FileText,
  pasta: FolderOpen,
  site: Globe2,
  membro: UserRound,
  tarefa: ListTodo,
  fluxo: Workflow,
};

export function SearchCommand() {
  const router = useRouter();
  const { searchOpen, closeSearch, openSearch, toast } = useUi();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("doc:recent-searches");
      if (raw) setRecent(JSON.parse(raw) as string[]);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      }
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openSearch, closeSearch]);

  useEffect(() => {
    if (!searchOpen) return;
    setTimeout(() => inputRef.current?.focus(), 40);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const q = query.trim();
    if (!q) {
      setHits([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = window.setTimeout(() => {
      setHits(searchAll(q));
      setLoading(false);
      setActive(0);
    }, 280);
    return () => window.clearTimeout(t);
  }, [query, searchOpen]);

  const remember = (term: string) => {
    const next = [term, ...recent.filter((r) => r !== term)].slice(0, 6);
    setRecent(next);
    localStorage.setItem("doc:recent-searches", JSON.stringify(next));
  };

  const go = (href: string, label: string) => {
    remember(label);
    closeSearch();
    setQuery("");
    router.push(href);
  };

  const suggestions = useMemo(() => {
    if (query.trim()) return [];
    return trendingSearches;
  }, [query]);

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-start justify-center bg-[var(--overlay)] px-3 pt-[10vh] backdrop-blur-sm sm:px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeSearch();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <Search className="h-5 w-5 text-brand" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActive((v) => Math.min(v + 1, Math.max(hits.length - 1, 0)));
                  }
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActive((v) => Math.max(v - 1, 0));
                  }
                  if (e.key === "Enter") {
                    if (hits[active]) go(hits[active].href, hits[active].label);
                    else if (query.trim()) {
                      remember(query.trim());
                      toast(`A pesquisar “${query.trim()}”`);
                    }
                  }
                }}
                placeholder="Pesquisar ficheiros, sites, pessoas, tarefas…"
                className="h-11 w-full bg-transparent text-base text-ink outline-none placeholder:text-muted"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="rounded-md p-1.5 text-muted hover:bg-canvas hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <kbd className="hidden rounded-md border border-line bg-canvas px-1.5 py-0.5 text-[10px] text-muted sm:inline">
                esc
              </kbd>
            </div>

            <div className="max-h-[55vh] overflow-y-auto scroll-thin p-2">
              {!query.trim() && (
                <div className="space-y-4 p-2">
                  <Section title="Mais pesquisados" icon={TrendingUp}>
                    <div className="flex flex-wrap gap-2">
                      {suggestions.map((term, i) => (
                        <motion.button
                          key={term}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.04 }}
                          onClick={() => setQuery(term)}
                          className="rounded-full border border-line bg-canvas px-3 py-1.5 text-sm text-ink-soft transition hover:border-brand/40 hover:bg-accent-soft hover:text-brand"
                        >
                          {term}
                        </motion.button>
                      ))}
                    </div>
                  </Section>

                  {recent.length > 0 && (
                    <Section title="Recentes" icon={Clock3}>
                      <div className="space-y-1">
                        {recent.map((term) => (
                          <button
                            key={term}
                            onClick={() => setQuery(term)}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-ink-soft hover:bg-accent-soft hover:text-brand"
                          >
                            <Clock3 className="h-4 w-4 opacity-60" />
                            {term}
                          </button>
                        ))}
                      </div>
                    </Section>
                  )}

                  <Section title="Atalhos rápidos" icon={Sparkles}>
                    <div className="grid gap-1 sm:grid-cols-2">
                      {[
                        { label: "Meus ficheiros", href: "/ficheiros" },
                        { label: "Partilhados", href: "/partilhados" },
                        { label: "Sites", href: "/sites" },
                        { label: "Tarefas", href: "/tarefas" },
                      ].map((item) => (
                        <button
                          key={item.href}
                          onClick={() => go(item.href, item.label)}
                          className="rounded-lg border border-line px-3 py-2.5 text-left text-sm text-ink transition hover:border-brand/30 hover:bg-accent-soft"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </Section>
                </div>
              )}

              {query.trim() && loading && (
                <div className="space-y-2 p-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="skeleton h-14 rounded-xl"
                      style={{ animationDelay: `${i * 80}ms` }}
                    />
                  ))}
                </div>
              )}

              {query.trim() && !loading && hits.length === 0 && (
                <div className="px-4 py-10 text-center">
                  <p className="text-base font-semibold text-ink">
                    Sem resultados para “{query}”
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    Tente DASSI, um nome de colaborador ou um fluxo.
                  </p>
                </div>
              )}

              {query.trim() && !loading && hits.length > 0 && (
                <div className="space-y-1 p-1">
                  {hits.map((hit, i) => {
                    const Icon = typeIcon[hit.type];
                    return (
                      <button
                        key={hit.id}
                        onMouseEnter={() => setActive(i)}
                        onClick={() => go(hit.href, hit.label)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition",
                          active === i
                            ? "bg-accent-soft text-brand"
                            : "hover:bg-canvas",
                        )}
                      >
                        <span className="grid h-10 w-10 place-items-center rounded-xl bg-surface text-brand ring-1 ring-line">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-ink">
                            {hit.label}
                          </span>
                          <span className="block truncate text-xs text-muted">
                            {hit.subtitle}
                          </span>
                        </span>
                        <span className="rounded-md bg-canvas px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted">
                          {hit.type}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line px-4 py-2 text-[11px] text-muted">
              <span>↑↓ navegar · Enter abrir</span>
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded border border-line px-1">⌘</kbd>K
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
        <Icon className="h-3.5 w-3.5" />
        {title}
      </div>
      {children}
    </section>
  );
}
