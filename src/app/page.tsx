"use client";

import { FadeIn } from "@/components/motion/FadeIn";
import { useUi } from "@/components/providers/UiProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { activities, sites, tasks } from "@/lib/data";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckSquare,
  FolderOpen,
  Globe2,
  Search,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

const shortcuts = [
  {
    href: "/ficheiros",
    title: "Meus ficheiros",
    text: "Carregar e organizar documentos",
    icon: FolderOpen,
  },
  {
    href: "/partilhados",
    title: "Partilhados",
    text: "Pastas da equipa e DASSI",
    icon: Globe2,
  },
  {
    href: "/tarefas",
    title: "Tarefas",
    text: `${tasks.filter((t) => t.status === "Ativo").length} activas agora`,
    icon: CheckSquare,
  },
];

export default function HomePage() {
  const { openSearch } = useUi();
  const activeTasks = tasks.filter((t) => t.status === "Ativo").length;

  return (
    <div className="min-h-full bg-canvas p-3 md:p-6">
      <div className="mx-auto max-w-5xl space-y-4">
        <FadeIn>
          <section className="relative overflow-hidden rounded-3xl border border-line bg-surface px-5 py-8 md:px-10 md:py-12">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand/15 blur-3xl" />
            <div className="absolute -bottom-20 left-10 h-40 w-40 rounded-full bg-brand/10 blur-3xl" />
            <div className="relative max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-brand">
                <Sparkles className="h-3.5 w-3.5" />
                Doc · gov.ao
              </div>
              <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-ink md:text-5xl">
                Trabalhe com clareza.
              </h1>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted md:text-base">
                Documentos, sites e fluxos num só lugar — sem ruído.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button size="lg" onClick={openSearch}>
                  <Search className="h-4 w-4" />
                  Pesquisar no Doc
                </Button>
                <Link href="/sites">
                  <Button variant="secondary" size="lg">
                    Abrir site
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Badge tone="brand">{activeTasks} tarefas activas</Badge>
                <Badge tone="muted">{sites[0].name.split(" ")[0]}…</Badge>
              </div>
            </div>
          </section>
        </FadeIn>

        <div className="grid gap-3 md:grid-cols-3">
          {shortcuts.map((item, i) => (
            <motion.div
              key={item.href}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i }}
            >
              <Link
                href={item.href}
                className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-[var(--shadow)]"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-soft text-brand transition group-hover:bg-brand group-hover:text-white">
                  <item.icon className="h-5 w-5" />
                </span>
                <p className="mt-4 text-base font-semibold text-ink">
                  {item.title}
                </p>
                <p className="mt-1 text-sm text-muted">{item.text}</p>
              </Link>
            </motion.div>
          ))}
        </div>

        <FadeIn delay={0.1}>
          <section className="rounded-2xl border border-line bg-surface p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-ink">Actividade recente</h2>
              <Link href="/sites" className="text-xs font-medium text-brand">
                Ver site
              </Link>
            </div>
            <div className="space-y-2">
              {activities.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 rounded-xl bg-canvas px-3 py-2.5"
                >
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />
                  <div className="min-w-0">
                    <p className="text-sm text-ink">
                      <span className="font-semibold">{item.user}</span>{" "}
                      {item.action}{" "}
                      <span className="text-brand">{item.target}</span>
                    </p>
                    <p className="text-xs text-muted">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </FadeIn>
      </div>
    </div>
  );
}
