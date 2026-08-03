"use client";

import { useUi } from "@/components/providers/UiProvider";
import { Button } from "@/components/ui/Button";
import { motion } from "framer-motion";
import { FolderPlus, Upload } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

export function DropZone() {
  const { toast, openCreateFolder } = useUi();
  const [active, setActive] = useState(false);
  const [files, setFiles] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | null) => {
    if (!list?.length) return;
    const names = Array.from(list).map((f) => f.name);
    setFiles((prev) => [...names, ...prev].slice(0, 8));
    toast(
      names.length === 1
        ? `Ficheiro pronto: ${names[0]}`
        : `${names.length} ficheiros prontos para carregar`,
    );
  };

  return (
    <motion.div
      onDragEnter={() => setActive(true)}
      onDragLeave={() => setActive(false)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        setActive(false);
        addFiles(e.dataTransfer.files);
      }}
      animate={{
        borderColor: active ? "rgba(0,130,201,0.55)" : "rgba(0,130,201,0.25)",
        backgroundColor: active
          ? "rgba(230,243,251,0.8)"
          : "rgba(255,255,255,1)",
      }}
      className="drop-zone m-2 rounded-xl border-2 border-dashed p-6 sm:m-3 sm:p-8 md:m-4 md:p-12"
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />

      <div className="mx-auto max-w-xl text-center">
        <motion.div animate={{ y: active ? -4 : 0 }} className="mx-auto mb-4">
          <Image
            src="/icons/folder.svg"
            alt=""
            width={72}
            height={72}
            className="mx-auto"
            unoptimized
          />
        </motion.div>
        <h2 className="text-xl font-bold text-ink sm:text-2xl md:text-3xl">
          Arraste e solte para carregar ficheiros!
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          Arraste os ficheiros da sua área de trabalho e solte-os aqui para
          carregar. Também pode soltar ficheiros em pastas.
        </p>

        <p className="mt-6 text-sm font-medium text-ink-soft">
          Também é possível…
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2 sm:gap-3">
          <Button size="lg" onClick={() => inputRef.current?.click()}>
            <Upload className="h-4 w-4" />
            Carregar ficheiros
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => openCreateFolder()}
          >
            <FolderPlus className="h-4 w-4" />
            Criar uma pasta
          </Button>
        </div>

        {files.length > 0 && (
          <div className="mt-6 rounded-lg border border-line bg-surface p-3 text-left">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
              Prontos para upload
            </p>
            <ul className="space-y-1">
              {files.map((name) => (
                <li
                  key={name}
                  className="truncate rounded-md bg-accent-soft px-2 py-1.5 text-sm text-ink"
                >
                  {name}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </motion.div>
  );
}
