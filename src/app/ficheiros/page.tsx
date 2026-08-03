"use client";

import { DropZone } from "@/components/files/DropZone";
import { Toolbar } from "@/components/files/Toolbar";
import { FadeIn } from "@/components/motion/FadeIn";

export default function FicheirosPage() {
  return (
    <FadeIn>
      <div className="min-h-full bg-surface">
        <Toolbar
          title="Meus ficheiros"
          breadcrumbs={["Biblioteca", "Meus ficheiros"]}
        />
        <DropZone />
        <div className="flex items-center justify-between border-t border-line px-4 py-2 text-xs text-muted">
          <span>0 – 0 de 0</span>
          <span>Pasta vazia · pronta a receber ficheiros</span>
        </div>
      </div>
    </FadeIn>
  );
}
