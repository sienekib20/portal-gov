"use client";

import { FadeIn, Stagger, StaggerItem } from "@/components/motion/FadeIn";
import { useUi } from "@/components/providers/UiProvider";
import { MemberProfile } from "@/components/sites/MemberProfile";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { usePersistedState } from "@/hooks/usePersistedState";
import { activities, dassiFiles, members, sites } from "@/lib/data";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Activity, FileText, Settings, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

const tabs = [
  { id: "perfil", label: "Perfil", icon: Users },
  { id: "painel", label: "Painel do site", icon: Activity },
  { id: "biblioteca", label: "Biblioteca", icon: FileText },
  { id: "membros", label: "Membros", icon: Users },
] as const;

export default function SitesPage() {
  const { toast } = useUi();
  const [tab, setTab] = usePersistedState<(typeof tabs)[number]["id"]>(
    "sites:tab",
    "perfil",
  );
  const [selectedId, setSelectedId] = usePersistedState(
    "sidebar:sites:selectedMember",
    members[0]?.id ?? "",
  );
  const selected = useMemo(
    () => members.find((m) => m.id === selectedId) ?? members[0],
    [selectedId],
  );
  const site = sites[0];

  const selectMember = (id: string) => {
    setSelectedId(id);
    setTab("perfil");
  };

  return (
    <div className="min-h-full bg-surface">
      <FadeIn>
        <section className="border-b border-line px-3 py-3 sm:px-4 sm:py-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 max-w-3xl">
              <h1 className="text-xl font-bold leading-tight text-ink sm:text-2xl md:text-3xl">
                {site.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge tone="success">{site.privacy}</Badge>
                <Badge tone="muted">{members.length} membros</Badge>
                <Badge tone="teal">Activo {site.lastActivity}</Badge>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toast("Definições do site — demo")}
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-3 flex gap-1 overflow-x-auto scroll-thin rounded-lg bg-canvas p-1">
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "relative flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition",
                    active ? "text-brand" : "text-ink-soft hover:text-ink",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="site-tab"
                      className="absolute inset-0 rounded-md bg-surface shadow-sm"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                    />
                  )}
                  <Icon className="relative h-4 w-4" />
                  <span className="relative">{item.label}</span>
                </button>
              );
            })}
          </div>
        </section>
      </FadeIn>

      {tab === "perfil" && selected && <MemberProfile member={selected} />}
      {tab === "painel" && <PainelView />}
      {tab === "biblioteca" && <BibliotecaView />}
      {tab === "membros" && (
        <MembrosView selectedId={selectedId} onSelect={selectMember} />
      )}
    </div>
  );
}

function PainelView() {
  const [who, setWho] = useState("Atividades de todos");
  const [kind, setKind] = useState("todos os itens");
  const [range, setRange] = useState("nos últimos 7 dias");
  const [contentFilter, setContentFilter] = useState("Modifiquei recentemente");

  const filtered = useMemo(() => {
    return activities.filter((item) => {
      if (who === "Apenas as minhas" && item.user !== "Sienekib") return false;
      if (kind === "Documentos" && item.kind !== "documento") return false;
      if (kind === "Pastas" && item.kind !== "pasta") return false;
      if (range === "hoje" && item.daysAgo > 0) return false;
      if (range === "nos últimos 7 dias" && item.daysAgo > 7) return false;
      return true;
    });
  }, [who, kind, range]);

  const recentDocs = useMemo(() => {
    if (contentFilter === "Favoritos") {
      return dassiFiles.filter((f) => f.favorite);
    }
    return dassiFiles;
  }, [contentFilter]);

  return (
    <Stagger className="space-y-0">
      <StaggerItem>
        <section className="border-b border-line p-3 sm:p-4">
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Conteúdo do site
            </h2>
            <div className="w-full sm:w-56">
              <Select
                value={contentFilter}
                onChange={(e) => setContentFilter(e.target.value)}
              >
                <option>Modifiquei recentemente</option>
                <option>Todos os documentos</option>
                <option>Favoritos</option>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            {recentDocs.map((doc) => (
              <Link
                key={doc.id}
                href="/partilhados"
                className="flex items-center gap-3 rounded-lg border border-line px-3 py-2.5 transition hover:border-brand/30 hover:bg-accent-soft/50"
              >
                <Image
                  src={
                    doc.type === "pdf"
                      ? "/icons/application-pdf.svg"
                      : doc.type === "xlsx"
                        ? "/icons/x-office-spreadsheet.svg"
                        : "/icons/x-office-document.svg"
                  }
                  alt=""
                  width={28}
                  height={28}
                  unoptimized
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-brand">
                    {doc.name}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {doc.modified} · {doc.size}
                  </p>
                </div>
              </Link>
            ))}
            {recentDocs.length === 0 && (
              <p className="rounded-lg border border-dashed border-line px-3 py-6 text-center text-sm text-muted">
                Sem documentos neste filtro.
              </p>
            )}
          </div>
        </section>
      </StaggerItem>

      <StaggerItem>
        <section className="p-3 sm:p-4">
          <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Actividades do site
            </h2>
            <div className="grid w-full gap-2 sm:grid-cols-3 lg:max-w-xl">
              <Select value={who} onChange={(e) => setWho(e.target.value)}>
                <option>Atividades de todos</option>
                <option>Apenas as minhas</option>
              </Select>
              <Select value={kind} onChange={(e) => setKind(e.target.value)}>
                <option>todos os itens</option>
                <option>Documentos</option>
                <option>Pastas</option>
              </Select>
              <Select value={range} onChange={(e) => setRange(e.target.value)}>
                <option value="nos últimos 7 dias">nos últimos 7 dias</option>
                <option value="hoje">hoje</option>
                <option value="nos últimos 30 dias">nos últimos 30 dias</option>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-lg border border-line px-3 py-2.5"
              >
                <Image
                  src="/icons/folder.svg"
                  alt=""
                  width={20}
                  height={20}
                  className="mt-0.5"
                  unoptimized
                />
                <div className="min-w-0">
                  <p className="text-sm text-ink">
                    <span className="font-semibold">{item.user}</span>{" "}
                    {item.action}{" "}
                    <span className="text-brand">{item.target}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-muted">{item.time}</p>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <p className="rounded-lg border border-dashed border-line px-3 py-8 text-center text-sm text-muted">
                Nenhuma actividade para estes filtros.
              </p>
            )}
          </div>
        </section>
      </StaggerItem>
    </Stagger>
  );
}

function BibliotecaView() {
  const { toast } = useUi();
  return (
    <FadeIn>
      <div className="p-4 sm:p-6">
        <div className="mx-auto max-w-lg text-center">
          <Image
            src="/icons/folder.svg"
            alt=""
            width={56}
            height={56}
            className="mx-auto"
            unoptimized
          />
          <p className="mt-3 text-xl font-bold text-ink">
            Biblioteca de documentos
          </p>
          <p className="mx-auto mt-1 text-sm text-muted">
            Abra a biblioteca partilhada do site ou carregue novos ficheiros.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link href="/partilhados">
              <Button>Abrir biblioteca</Button>
            </Link>
            <Link href="/ficheiros">
              <Button variant="secondary">Carregar ficheiros</Button>
            </Link>
            <Button
              variant="ghost"
              onClick={() => toast("Sincronização iniciada (demo)")}
            >
              Sincronizar
            </Button>
          </div>
        </div>
      </div>
    </FadeIn>
  );
}

function MembrosView({
  selectedId,
  onSelect,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <FadeIn>
      <section className="p-3 sm:p-4">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-ink sm:text-xl">
            Membros do site
          </h2>
          <Badge tone="brand">{members.length} no total</Badge>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {members.map((m, i) => (
            <motion.button
              key={m.id}
              type="button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
              onClick={() => onSelect(m.id)}
              className={cn(
                "rounded-lg border p-3 text-left transition",
                selectedId === m.id
                  ? "border-brand bg-accent-soft"
                  : "border-line hover:border-brand/30 hover:bg-accent-soft/40",
              )}
            >
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-sm font-semibold text-white">
                  {m.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{m.name}</p>
                  <p className="truncate text-xs text-muted">
                    {m.email || m.role}
                  </p>
                  <p className="truncate text-[11px] text-muted">
                    {m.phone || m.mobile || "Sem telefone"}
                  </p>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </section>
    </FadeIn>
  );
}
