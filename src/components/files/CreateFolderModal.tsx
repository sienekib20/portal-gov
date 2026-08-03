"use client";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FolderPlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function CreateFolderModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
}) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setName("");
    setError("");
    const t = window.setTimeout(() => inputRef.current?.focus(), 50);
    return () => window.clearTimeout(t);
  }, [open]);

  const submit = () => {
    const value = name.trim();
    if (!value) {
      setError("Indique um nome para a pasta.");
      inputRef.current?.focus();
      return;
    }
    if (/[\\/:*?"<>|]/.test(value)) {
      setError("O nome contém caracteres inválidos.");
      return;
    }
    onCreate(value);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Criar pasta"
      description="A pasta será criada em Meus ficheiros."
    >
      <div className="mb-4 flex items-center gap-3 rounded-xl bg-accent-soft px-3 py-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white">
          <FolderPlus className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-medium text-ink">Nova pasta</p>
          <p className="text-xs text-muted">Escolha um nome claro e único.</p>
        </div>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-muted">
          Nome da pasta
        </span>
        <input
          ref={inputRef}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="Ex.: Relatórios 2026"
          className="h-11 w-full rounded-lg border border-line bg-canvas px-3 text-sm text-ink outline-none transition focus:border-brand focus:bg-surface focus:ring-4 focus:ring-brand/15"
        />
      </label>
      {error && <p className="mt-2 text-xs text-danger">{error}</p>}

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancelar
        </Button>
        <Button onClick={submit}>
          <FolderPlus className="h-4 w-4" />
          Criar pasta
        </Button>
      </div>
    </Modal>
  );
}
