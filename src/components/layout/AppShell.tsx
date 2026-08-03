"use client";

import { SideNav } from "@/components/layout/SideNav";
import { TopBar } from "@/components/layout/TopBar";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { UiProvider } from "@/components/providers/UiProvider";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <ThemeProvider>
      <UiProvider>
        <div className="flex h-dvh flex-col overflow-hidden bg-canvas">
          <TopBar />
          <div className="flex min-h-0 flex-1 overflow-hidden">
            <SideNav />
            <main className="min-h-0 min-w-0 flex-1 overflow-y-auto scroll-thin overscroll-contain">
              <AnimatePresence mode="wait">
                <motion.div
                  key={pathname}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="min-h-full"
                >
                  {children}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>
      </UiProvider>
    </ThemeProvider>
  );
}
