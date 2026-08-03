"use client";

import { useUi } from "@/components/providers/UiProvider";
import { currentUser, notifications, sites } from "@/lib/data";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  CheckSquare,
  ChevronDown,
  FolderOpen,
  Globe2,
  Home,
  Menu,
  Search,
  Settings,
  Star,
  Users,
  Workflow,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type MenuKey = "sites" | "tarefas" | "notif" | "user" | null;

export function TopBar() {
  const pathname = usePathname();
  const { toggleSidebar, toast, openSearch } = useUi();
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpenMenu(null);
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
  }, [pathname]);

  return (
    <header className="z-40 shrink-0 border-b border-line bg-surface">
      <div className="h-0.5 w-full bg-brand" />

      <div
        className="flex flex-wrap items-center gap-2 px-2 py-2 sm:px-3 md:px-4"
        ref={navRef}
      >
        <button
          onClick={toggleSidebar}
          className="grid h-9 w-9 place-items-center rounded-lg text-ink-soft transition hover:bg-canvas hover:text-brand lg:hidden"
          aria-label="Abrir menu lateral"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link href="/" className="mr-1 flex shrink-0 items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand text-[11px] font-bold tracking-wide text-white">
            gov
          </span>
          <div className="hidden min-[400px]:block">
            <p className="text-sm font-semibold leading-none text-ink">Doc</p>
            <p className="mt-0.5 text-[11px] text-muted">gov.ao</p>
          </div>
        </Link>

        <nav className="hidden min-w-0 flex-1 items-center gap-0.5 md:flex">
          <NavLink href="/" active={pathname === "/"} icon={Home}>
            Página inicial
          </NavLink>
          <NavLink
            href="/ficheiros"
            active={pathname.startsWith("/ficheiros")}
            icon={FolderOpen}
          >
            Meus ficheiros
          </NavLink>
          <NavLink
            href="/partilhados"
            active={pathname.startsWith("/partilhados")}
            icon={Users}
          >
            Partilhados
          </NavLink>

          <div className="relative">
            <button
              onClick={() => setOpenMenu(openMenu === "sites" ? null : "sites")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm transition",
                pathname.startsWith("/sites") || openMenu === "sites"
                  ? "bg-accent-soft font-medium text-brand"
                  : "text-ink-soft hover:bg-canvas hover:text-ink",
              )}
            >
              <Globe2 className="h-4 w-4" />
              <span className="hidden lg:inline">Sites</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <AnimatePresence>
              {openMenu === "sites" && (
                <Dropdown>
                  <DropdownLabel>Sites recentes</DropdownLabel>
                  {sites.map((site) => (
                    <Link
                      key={site.id}
                      href="/sites"
                      className="flex items-start gap-3 px-3 py-3 transition hover:bg-accent-soft"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-brand text-xs font-bold text-white">
                        {site.name.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="min-w-0">
                        <span className="line-clamp-2 text-sm font-medium text-ink">
                          {site.name}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted">
                          {site.privacy} · {site.members} membros
                        </span>
                      </span>
                    </Link>
                  ))}
                  <DropdownLabel bordered>Útil</DropdownLabel>
                  <DropdownItem href="/sites" icon={Globe2}>
                    Meus sites
                  </DropdownItem>
                  <DropdownItem href="/sites" icon={Star}>
                    Favoritos
                  </DropdownItem>
                </Dropdown>
              )}
            </AnimatePresence>
          </div>

          <div className="relative">
            <button
              onClick={() =>
                setOpenMenu(openMenu === "tarefas" ? null : "tarefas")
              }
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm transition",
                pathname.startsWith("/tarefas") ||
                  pathname.startsWith("/fluxos") ||
                  openMenu === "tarefas"
                  ? "bg-accent-soft font-medium text-brand"
                  : "text-ink-soft hover:bg-canvas hover:text-ink",
              )}
            >
              <CheckSquare className="h-4 w-4" />
              <span className="hidden lg:inline">Tarefas</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <AnimatePresence>
              {openMenu === "tarefas" && (
                <Dropdown>
                  <DropdownItem href="/tarefas" icon={CheckSquare}>
                    Minhas tarefas
                  </DropdownItem>
                  <DropdownItem href="/fluxos" icon={Workflow} bordered>
                    Fluxos de trabalho que iniciei
                  </DropdownItem>
                </Dropdown>
              )}
            </AnimatePresence>
          </div>
        </nav>

        <button
          onClick={openSearch}
          className="relative order-last flex h-10 w-full min-w-0 items-center gap-2 rounded-xl border border-line bg-canvas px-3 text-left text-sm text-muted transition hover:border-brand/35 hover:bg-accent-soft sm:order-none sm:ml-auto sm:max-w-xs sm:flex-1 lg:max-w-md"
        >
          <Search className="h-4 w-4 text-brand" />
          <span className="flex-1 truncate">Pesquisar ficheiros, sites…</span>
          <kbd className="hidden rounded-md border border-line bg-surface px-1.5 py-0.5 text-[10px] text-muted sm:inline">
            ⌘K
          </kbd>
        </button>

        <div className="ml-auto flex items-center gap-1 sm:ml-0">
          <div className="relative">
            <button
              onClick={() =>
                setOpenMenu(openMenu === "notif" ? null : "notif")
              }
              className="relative grid h-9 w-9 place-items-center rounded-lg text-ink-soft transition hover:bg-canvas hover:text-brand"
              aria-label="Notificações"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-brand" />
            </button>
            <AnimatePresence>
              {openMenu === "notif" && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="absolute right-0 top-full z-50 mt-1 w-[min(92vw,320px)] overflow-hidden rounded-lg border border-line bg-surface shadow-lg"
                >
                  <div className="border-b border-line px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                    Notificações
                  </div>
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => {
                        toast(n.title);
                        setOpenMenu(null);
                      }}
                      className="block w-full border-b border-line px-3 py-2.5 text-left last:border-0 hover:bg-accent-soft"
                    >
                      <p className="text-sm font-medium text-ink">{n.title}</p>
                      <p className="text-xs text-muted">{n.body}</p>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/definicoes"
            className={cn(
              "grid h-9 w-9 place-items-center rounded-lg transition",
              pathname.startsWith("/definicoes")
                ? "bg-accent-soft text-brand"
                : "text-ink-soft hover:bg-canvas hover:text-brand",
            )}
            aria-label="Definições"
          >
            <Settings className="h-4 w-4" />
          </Link>

          <button
            onClick={() => setOpenMenu(openMenu === "user" ? null : "user")}
            className="ml-1 flex items-center gap-2 rounded-lg border border-line bg-canvas py-1 pl-1 pr-2.5 transition hover:border-brand/30"
          >
            <span className="relative grid h-7 w-7 place-items-center rounded-md bg-brand text-[11px] font-semibold text-white">
              {currentUser.initials}
              <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-success ring-2 ring-canvas" />
            </span>
            <span className="hidden text-xs font-medium text-ink sm:inline">
              {currentUser.name}
            </span>
          </button>
          <AnimatePresence>
            {openMenu === "user" && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="absolute right-2 top-[52px] z-50 w-64 overflow-hidden rounded-lg border border-line bg-surface shadow-lg sm:right-4"
              >
                <div className="border-b border-line px-3 py-3">
                  <p className="font-semibold text-ink">{currentUser.name}</p>
                  <p className="text-xs text-muted">{currentUser.email}</p>
                </div>
                <Link
                  href="/definicoes"
                  className="block px-3 py-2.5 text-sm text-ink-soft hover:bg-accent-soft"
                >
                  Definições
                </Link>
                <button
                  onClick={() => {
                    toast("Sessão mantida (demo)");
                    setOpenMenu(null);
                  }}
                  className="w-full px-3 py-2.5 text-left text-sm text-ink-soft hover:bg-accent-soft"
                >
                  Terminar sessão
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex w-full gap-1 overflow-x-auto scroll-thin pb-0.5 md:hidden">
          <NavLink href="/" active={pathname === "/"} icon={Home}>
            Início
          </NavLink>
          <NavLink
            href="/ficheiros"
            active={pathname.startsWith("/ficheiros")}
            icon={FolderOpen}
          >
            Ficheiros
          </NavLink>
          <NavLink
            href="/partilhados"
            active={pathname.startsWith("/partilhados")}
            icon={Users}
          >
            Partilhados
          </NavLink>
          <NavLink
            href="/sites"
            active={pathname.startsWith("/sites")}
            icon={Globe2}
          >
            Sites
          </NavLink>
          <NavLink
            href="/tarefas"
            active={pathname.startsWith("/tarefas")}
            icon={CheckSquare}
          >
            Tarefas
          </NavLink>
          <NavLink
            href="/definicoes"
            active={pathname.startsWith("/definicoes")}
            icon={Settings}
          >
            Definições
          </NavLink>
        </div>
      </div>
    </header>
  );
}

function NavLink({
  href,
  active,
  icon: Icon,
  children,
}: {
  href: string;
  active: boolean;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-2 text-sm transition sm:px-3",
        active
          ? "bg-accent-soft font-medium text-brand"
          : "text-ink-soft hover:bg-canvas hover:text-ink",
      )}
    >
      <Icon className="h-4 w-4" />
      <span>{children}</span>
    </Link>
  );
}

function Dropdown({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      className="absolute left-0 top-full z-50 mt-1 w-[min(92vw,320px)] overflow-hidden rounded-lg border border-line bg-surface shadow-lg"
    >
      {children}
    </motion.div>
  );
}

function DropdownLabel({
  children,
  bordered,
}: {
  children: React.ReactNode;
  bordered?: boolean;
}) {
  return (
    <div
      className={cn(
        "px-3 py-2",
        bordered ? "border-t border-line" : "border-b border-line",
      )}
    >
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
        {children}
      </p>
    </div>
  );
}

function DropdownItem({
  href,
  icon: Icon,
  children,
  bordered,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  bordered?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2 px-3 py-2.5 text-sm text-ink-soft transition hover:bg-accent-soft hover:text-brand",
        bordered && "border-t border-line",
      )}
    >
      <Icon className="h-4 w-4" />
      {children}
    </Link>
  );
}
