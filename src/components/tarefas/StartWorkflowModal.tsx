"use client";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Play } from "lucide-react";
import { useEffect, useState } from "react";

const workflowTypes = [
  "Despacho/Tratamento",
  "Assinatura Digital",
  "Aprovação",
];

export function StartWorkflowModal({
  open,
  onClose,
  onStart,
}: {
  open: boolean;
  onClose: () => void;
  onStart: (payload: { type: string; description: string; priority: string }) => void;
}) {
  const [type, setType] = useState(workflowTypes[0]);
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Média");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setDescription("");
    setType(workflowTypes[0]);
    setPriority("Média");
    setError("");
  }, [open]);

  const submit = () => {
    if (!description.trim()) {
      setError("Descreva o fluxo de trabalho.");
      return;
    }
    onStart({ type, description: description.trim(), priority });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Iniciar fluxo de trabalho"
      description="Defina o tipo, prioridade e uma descrição clara."
      className="max-w-lg"
    >
      <div className="space-y-3">
        <Select label="Tipo de fluxo" value={type} onChange={(e) => setType(e.target.value)}>
          {workflowTypes.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </Select>
        <Select
          label="Prioridade"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option>Alta</option>
          <option>Média</option>
          <option>Baixa</option>
        </Select>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-muted">
            Descrição
          </span>
          <textarea
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (error) setError("");
            }}
            rows={3}
            placeholder="Ex.: Revisão do despacho de aprovisionamento"
            className="w-full resize-none rounded-lg border border-line bg-canvas px-3 py-2.5 text-sm text-ink outline-none transition focus:border-brand focus:bg-surface focus:ring-4 focus:ring-brand/15"
          />
        </label>
        {error && <p className="text-xs text-danger">{error}</p>}
      </div>

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancelar
        </Button>
        <Button onClick={submit}>
          <Play className="h-4 w-4" />
          Iniciar
        </Button>
      </div>
    </Modal>
  );
}
