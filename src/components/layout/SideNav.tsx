"use client";

import { useUi } from "@/components/providers/UiProvider";
import { TreeBranch, TreeLeaf } from "@/components/ui/TreeView";
import { usePersistedState } from "@/hooks/usePersistedState";
import { members, sidebarShared, type Member } from "@/lib/data";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  CircleDot,
  Clock3,
  FileStack,
  FileText,
  Flag,
  FolderOpen,
  Globe2,
  LayoutDashboard,
  ListTodo,
  PenLine,
  PlayCircle,
  Search,
  Shield,
  Star,
  Tag,
  Upload,
  UserRound,
  Users,
  Workflow,
  X,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type OpenMap = Record<string, boolean>;

const filesDefaults: OpenMap = {
  documentos: true,
  partilhados: true,
  categorias: false,
  marcas: false,
};

const fluxosDefaults: OpenMap = {
  fluxos: true,
  prazo: true,
  iniciado: false,
  prioridade: true,
  tipo: true,
};

const atalhosDefaults: OpenMap = {
  acesso: true,
  biblioteca: true,
  processos: true,
};

const sitesDefaults: OpenMap = {
  administradores: true,
  colaboradores: true,
  leitores: true,
};

export function SideNav() {
  const pathname = usePathname();

  if (pathname.startsWith("/fluxos")) return <FluxosTree />;
  if (pathname.startsWith("/tarefas")) return <TarefasTree />;
  if (pathname.startsWith("/sites")) return <SitesTree />;
  if (
    pathname.startsWith("/ficheiros") ||
    pathname.startsWith("/partilhados")
  ) {
    return <FilesTree />;
  }

  return <AtalhosTree />;
}

function SidebarShell({
  title,
  subtitle,
  headerExtra,
  children,
}: {
  title: string;
  subtitle?: string;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { sidebarOpen, closeSidebar } = useUi();
  const pathname = usePathname();

  useEffect(() => {
    closeSidebar();
  }, [pathname, closeSidebar]);

  const panel = (
    <>
      <div className="flex shrink-0 items-start justify-between gap-2 border-b border-line px-3 py-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink">{title}</p>
          {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
        </div>
        <button
          onClick={closeSidebar}
          className="grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-canvas lg:hidden"
          aria-label="Fechar menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {headerExtra && (
        <div className="shrink-0 border-b border-line px-3 py-2.5">
          {headerExtra}
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto scroll-thin p-2">
        {children}
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden h-full w-[min(100%,300px)] shrink-0 flex-col border-r border-line bg-surface lg:flex">
        {panel}
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Fechar menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeSidebar}
              className="fixed inset-0 z-50 bg-ink/35 lg:hidden"
            />
            <motion.aside
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed bottom-0 left-0 top-0 z-50 flex w-[min(88vw,320px)] flex-col border-r border-line bg-surface shadow-xl lg:hidden"
            >
              {panel}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function AtalhosTree() {
  const pathname = usePathname();
  const [open, setOpen] = usePersistedState<OpenMap>(
    "sidebar:atalhos:open",
    atalhosDefaults,
  );

  const toggle = (id: string) =>
    setOpen((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <SidebarShell title="Atalhos" subtitle="Acesso rápido">
      <TreeBranch
        id="acesso"
        label="Acesso rápido"
        icon={LayoutDashboard}
        open={open.acesso ?? true}
        onToggle={() => toggle("acesso")}
      >
        <TreeLeaf
          label="Página inicial"
          icon={LayoutDashboard}
          href="/"
          active={pathname === "/"}
          level={1}
        />
        <TreeLeaf
          label="Painel do site"
          icon={Globe2}
          href="/sites"
          active={pathname.startsWith("/sites")}
          level={1}
        />
      </TreeBranch>

      <TreeBranch
        id="biblioteca"
        label="Biblioteca"
        icon={{ src: "/icons/folder.svg" }}
        open={open.biblioteca ?? true}
        onToggle={() => toggle("biblioteca")}
      >
        <TreeLeaf
          label="Meus ficheiros"
          icon={FolderOpen}
          href="/ficheiros"
          level={1}
        />
        <TreeLeaf
          label="Carregar ficheiros"
          icon={Upload}
          href="/ficheiros"
          level={1}
        />
        <TreeLeaf
          label="Ficheiros partilhados"
          icon={Users}
          href="/partilhados"
          level={1}
        />
      </TreeBranch>

      <TreeBranch
        id="processos"
        label="Processos"
        icon={Workflow}
        open={open.processos ?? true}
        onToggle={() => toggle("processos")}
      >
        <TreeLeaf
          label="Minhas tarefas"
          icon={ListTodo}
          href="/tarefas"
          level={1}
        />
        <TreeLeaf
          label="Fluxos que iniciei"
          icon={PlayCircle}
          href="/fluxos"
          level={1}
        />
      </TreeBranch>
    </SidebarShell>
  );
}

function SitesTree() {
  const { closeSidebar } = useUi();
  const [query, setQuery] = useState("");
  const [open, setOpen] = usePersistedState<OpenMap>(
    "sidebar:sites:open",
    sitesDefaults,
  );
  const [selectedId, setSelectedId] = usePersistedState(
    "sidebar:sites:selectedMember",
    members[0]?.id ?? "",
  );
  const [, setSitesTab] = usePersistedState("sites:tab", "perfil");

  const toggle = (id: string) =>
    setOpen((prev) => ({ ...prev, [id]: !prev[id] }));

  const selectMember = (id: string) => {
    setSelectedId(id);
    setSitesTab("perfil");
    closeSidebar();
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        (m.email?.toLowerCase().includes(q) ?? false),
    );
  }, [query]);

  const groups: { key: keyof OpenMap; label: string; role: Member["role"]; icon: typeof Shield }[] =
    [
      {
        key: "administradores",
        label: "Administradores",
        role: "Administrador",
        icon: Shield,
      },
      {
        key: "colaboradores",
        label: "Colaboradores",
        role: "Colaborador",
        icon: Users,
      },
      {
        key: "leitores",
        label: "Leitores",
        role: "Leitor",
        icon: UserRound,
      },
    ];

  return (
    <SidebarShell
      title="Colaboradores"
      subtitle={`${filtered.length} de ${members.length} membros`}
      headerExtra={
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar colaboradores…"
            className="h-9 w-full rounded-lg border border-line bg-canvas pl-8 pr-8 text-sm outline-none transition focus:border-brand focus:bg-surface focus:ring-4 focus:ring-brand/15"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      }
    >
      {filtered.length === 0 ? (
        <div className="px-2 py-8 text-center text-sm text-muted">
          Nenhum colaborador encontrado.
        </div>
      ) : (
        groups.map((group) => {
          const items = filtered.filter((m) => m.role === group.role);
          if (items.length === 0) return null;
          return (
            <TreeBranch
              key={group.key}
              id={group.key}
              label={`${group.label} (${items.length})`}
              icon={group.icon}
              open={open[group.key] ?? true}
              onToggle={() => toggle(group.key)}
            >
              {items.map((member) => (
                <MemberLeaf
                  key={member.id}
                  member={member}
                  active={selectedId === member.id}
                  onClick={() => selectMember(member.id)}
                />
              ))}
            </TreeBranch>
          );
        })
      )}
    </SidebarShell>
  );
}

function MemberLeaf({
  member,
  active,
  onClick,
}: {
  member: Member;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-md py-1.5 pr-2 text-left transition",
        active
          ? "bg-accent-soft"
          : "hover:bg-accent-soft/70",
      )}
      style={{ paddingLeft: 36 }}
    >
      <span
        className={cn(
          "grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-white",
          active ? "bg-brand" : "bg-brand/70",
        )}
      >
        {member.initials}
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block truncate text-sm",
            active ? "font-medium text-brand" : "text-ink",
          )}
        >
          {member.name}
        </span>
        <span className="block truncate text-[11px] text-muted">
          {member.email || member.role}
        </span>
      </span>
    </button>
  );
}

function FilesTree() {
  const pathname = usePathname();
  const [open, setOpen] = usePersistedState<OpenMap>(
    "sidebar:files:open",
    filesDefaults,
  );
  const [activeFolder, setActiveFolder] = usePersistedState(
    "sidebar:files:activeFolder",
    "DASSI",
  );
  const [activeDoc, setActiveDoc] = usePersistedState(
    "sidebar:files:activeDoc",
    "Todos os documentos",
  );

  const toggle = (id: string) =>
    setOpen((prev) => ({ ...prev, [id]: !prev[id] }));

  const title = pathname.startsWith("/partilhados")
    ? "Ficheiros partilhados"
    : "Meus ficheiros";

  return (
    <SidebarShell title={title} subtitle="Navegação da biblioteca">
      <TreeBranch
        id="documentos"
        label="Documentos"
        icon={FileStack}
        open={open.documentos ?? true}
        onToggle={() => toggle("documentos")}
      >
        <TreeLeaf
          label="Todos os documentos"
          icon={FileText}
          active={activeDoc === "Todos os documentos"}
          onClick={() => setActiveDoc("Todos os documentos")}
          level={1}
        />
        <TreeLeaf
          label="Estou a editar"
          icon={PenLine}
          active={activeDoc === "Estou a editar"}
          onClick={() => setActiveDoc("Estou a editar")}
          level={1}
        />
        <TreeLeaf
          label="Modificados recentemente"
          icon={Clock3}
          active={activeDoc === "Modificados recentemente"}
          onClick={() => setActiveDoc("Modificados recentemente")}
          level={1}
        />
        <TreeLeaf
          label="Meus favoritos"
          icon={Star}
          active={activeDoc === "Meus favoritos"}
          onClick={() => setActiveDoc("Meus favoritos")}
          level={1}
        />
      </TreeBranch>

      <TreeBranch
        id="partilhados"
        label="Ficheiros partilhados"
        icon={{ src: "/icons/folder-shared.svg" }}
        open={open.partilhados ?? true}
        onToggle={() => toggle("partilhados")}
      >
        {sidebarShared.map((name) => (
          <TreeLeaf
            key={name}
            label={name}
            icon={{ src: "/icons/folder.svg" }}
            href={`/partilhados?pasta=${encodeURIComponent(name)}`}
            active={
              activeFolder === name && pathname.startsWith("/partilhados")
            }
            onClick={() => setActiveFolder(name)}
            level={1}
          />
        ))}
      </TreeBranch>

      <TreeBranch
        id="categorias"
        label="Categorias"
        icon={Tag}
        open={open.categorias ?? false}
        onToggle={() => toggle("categorias")}
      >
        <TreeLeaf label="Raiz de categoria" icon={Tag} level={1} />
        <TreeLeaf label="Oficial" icon={Tag} level={1} />
        <TreeLeaf label="Departamento" icon={Tag} level={1} />
      </TreeBranch>

      <TreeBranch
        id="marcas"
        label="Marcas"
        icon={Users}
        open={open.marcas ?? false}
        onToggle={() => toggle("marcas")}
      >
        <TreeLeaf label="Sem marcas" icon={Tag} level={1} />
        <TreeLeaf label="Importante" icon={Flag} level={1} />
      </TreeBranch>
    </SidebarShell>
  );
}

function FluxosTree() {
  const router = useRouter();
  const [open, setOpen] = usePersistedState<OpenMap>(
    "sidebar:fluxos:open",
    fluxosDefaults,
  );
  const [active, setActive] = usePersistedState(
    "sidebar:fluxos:active",
    "Ativo",
  );

  const toggle = (id: string) =>
    setOpen((prev) => ({ ...prev, [id]: !prev[id] }));

  const select = (value: string) => {
    setActive(value);
    router.replace(`/fluxos?f=${encodeURIComponent(value)}`);
  };

  return (
    <SidebarShell title="Fluxos de trabalho" subtitle="Que iniciei">
      <TreeBranch
        id="fluxos"
        label="Fluxos de Trabalho"
        icon={Workflow}
        open={open.fluxos ?? true}
        onToggle={() => toggle("fluxos")}
      >
        <TreeLeaf
          label="Ativo"
          icon={CircleDot}
          active={active === "Ativo"}
          onClick={() => select("Ativo")}
          level={1}
        />
        <TreeLeaf
          label="Concluído"
          icon={CheckCircle2}
          active={active === "Concluído"}
          onClick={() => select("Concluído")}
          level={1}
        />
      </TreeBranch>

      <TreeBranch
        id="prazo"
        label="Prazo"
        icon={CalendarClock}
        open={open.prazo ?? true}
        onToggle={() => toggle("prazo")}
      >
        {["Hoje", "Amanhã", "Próximos 7 dias", "Atrasado", "Sem data"].map(
          (item) => (
            <TreeLeaf
              key={item}
              label={item}
              icon={
                item === "Atrasado"
                  ? AlertTriangle
                  : item === "Sem data"
                    ? Clock3
                    : CalendarDays
              }
              active={active === item}
              onClick={() => select(item)}
              level={1}
            />
          ),
        )}
      </TreeBranch>

      <TreeBranch
        id="iniciado"
        label="Iniciado"
        icon={PlayCircle}
        open={open.iniciado ?? false}
        onToggle={() => toggle("iniciado")}
      >
        {["Últimos 7 dias", "14 dias", "28 dias"].map((item) => (
          <TreeLeaf
            key={item}
            label={item}
            icon={Clock3}
            active={active === item}
            onClick={() => select(item)}
            level={1}
          />
        ))}
      </TreeBranch>

      <TreeBranch
        id="prioridade"
        label="Prioridade"
        icon={Flag}
        open={open.prioridade ?? true}
        onToggle={() => toggle("prioridade")}
      >
        {["Alta", "Média", "Baixa"].map((item) => (
          <TreeLeaf
            key={item}
            label={item}
            icon={Flag}
            active={active === item}
            onClick={() => select(item)}
            level={1}
          />
        ))}
      </TreeBranch>

      <TreeBranch
        id="tipo"
        label="Tipo de fluxo"
        icon={FileStack}
        open={open.tipo ?? true}
        onToggle={() => toggle("tipo")}
      >
        <TreeLeaf
          label="Despacho/Tratamento"
          icon={FileText}
          active={active === "Despacho/Tratamento"}
          onClick={() => select("Despacho/Tratamento")}
          level={1}
        />
      </TreeBranch>
    </SidebarShell>
  );
}

function TarefasTree() {
  const [open, setOpen] = usePersistedState<OpenMap>("sidebar:tarefas:open", {
    estado: true,
    prazo: true,
    tipo: true,
  });
  const [filters, setFilters] = usePersistedState("sidebar:tarefas:filters:v2", {
    status: "Todos",
    deadline: "Todos",
    workflowType: "Todos",
    taskType: "Todos",
    mineOnly: false,
  });

  const toggle = (id: string) =>
    setOpen((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <SidebarShell title="Minhas tarefas" subtitle="Filtros e vistas">
      <TreeBranch
        id="estado"
        label="Estado"
        icon={ListTodo}
        open={open.estado ?? true}
        onToggle={() => toggle("estado")}
      >
        {["Todos", "Ativo", "Concluído"].map((item) => (
          <TreeLeaf
            key={item}
            label={item}
            icon={item === "Concluído" ? CheckCircle2 : CircleDot}
            active={filters.status === item}
            onClick={() => setFilters((f) => ({ ...f, status: item }))}
            level={1}
          />
        ))}
      </TreeBranch>

      <TreeBranch
        id="prazo"
        label="Prazo"
        icon={CalendarClock}
        open={open.prazo ?? true}
        onToggle={() => toggle("prazo")}
      >
        {["Todos", "Sem data", "Próximos 7 dias", "Atrasado"].map((item) => (
          <TreeLeaf
            key={item}
            label={item}
            icon={item === "Atrasado" ? AlertTriangle : CalendarDays}
            active={filters.deadline === item}
            onClick={() => setFilters((f) => ({ ...f, deadline: item }))}
            level={1}
          />
        ))}
      </TreeBranch>

      <TreeBranch
        id="tipo"
        label="Tipo"
        icon={FileStack}
        open={open.tipo ?? true}
        onToggle={() => toggle("tipo")}
      >
        <TreeLeaf
          label="Todos os fluxos"
          icon={Workflow}
          active={filters.workflowType === "Todos"}
          onClick={() => setFilters((f) => ({ ...f, workflowType: "Todos" }))}
          level={1}
        />
        <TreeLeaf
          label="Despacho/Tratamento"
          icon={FileText}
          active={filters.workflowType === "Despacho/Tratamento"}
          onClick={() =>
            setFilters((f) => ({ ...f, workflowType: "Despacho/Tratamento" }))
          }
          level={1}
        />
        <TreeLeaf
          label="Assinatura Digital"
          icon={PenLine}
          active={filters.workflowType === "Assinatura Digital"}
          onClick={() =>
            setFilters((f) => ({ ...f, workflowType: "Assinatura Digital" }))
          }
          level={1}
        />
        <TreeLeaf
          label="Fluxos iniciados por mim"
          icon={PlayCircle}
          active={filters.mineOnly}
          onClick={() => setFilters((f) => ({ ...f, mineOnly: !f.mineOnly }))}
          level={1}
        />
      </TreeBranch>
    </SidebarShell>
  );
}
