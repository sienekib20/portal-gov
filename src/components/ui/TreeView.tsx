"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export type TreeIcon =
  | React.ComponentType<{ className?: string }>
  | { src: string; alt?: string };

type BranchProps = {
  id: string;
  label: string;
  icon?: TreeIcon;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  className?: string;
  level?: number;
};

export function TreeBranch({
  label,
  icon,
  open,
  onToggle,
  children,
  className,
  level = 0,
}: BranchProps) {
  return (
    <div className={cn("select-none", className)}>
      <button
        type="button"
        onClick={onToggle}
        className="group flex w-full items-center gap-1 rounded-md py-1.5 pr-2 text-left text-sm font-medium text-ink-soft transition hover:bg-accent-soft hover:text-ink"
        style={{ paddingLeft: 8 + level * 12 }}
        aria-expanded={open}
      >
        <motion.span
          animate={{ rotate: open ? 90 : 0 }}
          transition={{ duration: 0.15 }}
          className="grid h-4 w-4 shrink-0 place-items-center text-muted"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </motion.span>
        <TreeIconView icon={icon} />
        <span className="truncate">{label}</span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden"
          >
            <div className="relative pb-0.5">
              <span
                aria-hidden
                className="absolute bottom-1 top-0 w-px bg-line"
                style={{ left: 15 + level * 12 }}
              />
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

type LeafProps = {
  label: string;
  icon?: TreeIcon;
  active?: boolean;
  href?: string;
  onClick?: () => void;
  level?: number;
  badge?: ReactNode;
  className?: string;
};

export function TreeLeaf({
  label,
  icon,
  active,
  href,
  onClick,
  level = 1,
  badge,
  className,
}: LeafProps) {
  const styles = cn(
    "group flex w-full items-center gap-2 rounded-md py-1.5 pr-2 text-left text-sm transition",
    active
      ? "bg-accent-soft font-medium text-brand"
      : "text-ink-soft hover:bg-accent-soft hover:text-ink",
    className,
  );
  const style = { paddingLeft: 8 + level * 12 + 16 };

  const content = (
    <>
      <TreeIconView icon={icon} active={active} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {badge}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={styles} style={style} onClick={onClick}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={styles} style={style}>
      {content}
    </button>
  );
}

function TreeIconView({
  icon,
  active,
}: {
  icon?: TreeIcon;
  active?: boolean;
}) {
  if (!icon) return <span className="h-4 w-4 shrink-0" />;

  if ("src" in icon) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={icon.src}
        alt={icon.alt || ""}
        width={16}
        height={16}
        className="h-4 w-4 shrink-0 object-contain"
      />
    );
  }

  const Icon = icon;
  return (
    <Icon
      className={cn(
        "h-4 w-4 shrink-0",
        active ? "text-brand" : "text-muted group-hover:text-ink-soft",
      )}
    />
  );
}
