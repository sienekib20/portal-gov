"use client";

import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "accent" | "danger";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand text-white shadow-[0_8px_20px_rgba(0,130,201,0.28)] hover:bg-brand-deep",
  secondary:
    "bg-surface text-ink border border-line hover:bg-accent-soft hover:border-brand/25",
  ghost: "bg-transparent text-ink-soft hover:bg-accent-soft hover:text-brand",
  accent:
    "bg-brand text-white shadow-[0_8px_20px_rgba(0,130,201,0.28)] hover:bg-brand-deep",
  danger: "bg-danger/10 text-danger hover:bg-danger/15",
};

type Props = HTMLMotionProps<"button"> & {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  children: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: Props) {
  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-50",
        size === "sm" && "h-9 px-3 text-sm",
        size === "md" && "h-10 px-4 text-sm",
        size === "lg" && "h-11 px-5 text-base",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}
