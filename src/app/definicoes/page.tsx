"use client";

import { FadeIn } from "@/components/motion/FadeIn";
import { useTheme, type ThemeMode } from "@/components/providers/ThemeProvider";
import { useUi } from "@/components/providers/UiProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { currentUser } from "@/lib/data";
import { cn } from "@/lib/utils";
import {
  Bell,
  Check,
  Monitor,
  Moon,
  Palette,
  Shield,
  Sun,
  UserRound,
} from "lucide-react";
import { useState } from "react";

const themes: { id: ThemeMode; label: string; icon: typeof Sun; hint: string }[] =
  [
    { id: "light", label: "Claro", icon: Sun, hint: "Fundo claro institucional" },
    { id: "dark", label: "Escuro", icon: Moon, hint: "Conforto nocturno" },
    { id: "system", label: "Sistema", icon: Monitor, hint: "Segue o SO" },
  ];

export default function DefinicoesPage() {
  const { theme, setTheme, resolved } = useTheme();
  const { toast } = useUi();
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(true);
  const [digest, setDigest] = useState(false);

  return (
    <FadeIn>
      <div className="min-h-full bg-canvas p-3 md:p-6">
        <div className="mx-auto max-w-3xl space-y-4">
          <header className="rounded-2xl border border-line bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">
              Conta
            </p>
            <h1 className="mt-1 text-2xl font-bold text-ink md:text-3xl">
              Definições
            </h1>
            <p className="mt-1 text-sm text-muted">
              Preferências do Doc — tema, notificações e perfil.
            </p>
          </header>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <div className="mb-4 flex items-center gap-2">
              <Palette className="h-4 w-4 text-brand" />
              <h2 className="text-sm font-semibold text-ink">Aparência</h2>
              <Badge tone="muted">activo: {resolved}</Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {themes.map((item) => {
                const Icon = item.icon;
                const active = theme === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setTheme(item.id);
                      toast(`Tema: ${item.label}`);
                    }}
                    className={cn(
                      "rounded-xl border p-4 text-left transition",
                      active
                        ? "border-brand bg-accent-soft shadow-sm"
                        : "border-line hover:border-brand/30 hover:bg-canvas",
                    )}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-canvas text-brand">
                        <Icon className="h-5 w-5" />
                      </span>
                      {active && <Check className="h-4 w-4 text-brand" />}
                    </div>
                    <p className="font-semibold text-ink">{item.label}</p>
                    <p className="mt-0.5 text-xs text-muted">{item.hint}</p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <div className="mb-4 flex items-center gap-2">
              <UserRound className="h-4 w-4 text-brand" />
              <h2 className="text-sm font-semibold text-ink">Perfil</h2>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand text-lg font-bold text-white">
                {currentUser.initials}
              </span>
              <div>
                <p className="font-semibold text-ink">{currentUser.name}</p>
                <p className="text-sm text-muted">{currentUser.email}</p>
                <p className="text-xs text-brand">{currentUser.role}</p>
              </div>
              <Button
                variant="secondary"
                className="sm:ml-auto"
                onClick={() => toast("Edição de perfil — integração em breve")}
              >
                Editar perfil
              </Button>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <div className="mb-4 flex items-center gap-2">
              <Bell className="h-4 w-4 text-brand" />
              <h2 className="text-sm font-semibold text-ink">Notificações</h2>
            </div>
            <div className="space-y-3">
              <ToggleRow
                label="Alertas por email"
                description="Tarefas e fluxos atribuídos"
                checked={emailAlerts}
                onChange={setEmailAlerts}
              />
              <ToggleRow
                label="Notificações push"
                description="Actividade em ficheiros partilhados"
                checked={pushAlerts}
                onChange={setPushAlerts}
              />
              <ToggleRow
                label="Resumo diário"
                description="Email com o essencial do dia"
                checked={digest}
                onChange={setDigest}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <div className="mb-3 flex items-center gap-2">
              <Shield className="h-4 w-4 text-brand" />
              <h2 className="text-sm font-semibold text-ink">Segurança</h2>
            </div>
            <p className="mb-4 text-sm text-muted">
              Sessão activa neste dispositivo. Em produção liga-se ao SSO gov.ao.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() => toast("Sessões listadas (demo)")}
              >
                Ver sessões
              </Button>
              <Button
                variant="ghost"
                onClick={() => toast("Palavra-passe — integração SSO")}
              >
                Alterar palavra-passe
              </Button>
            </div>
          </section>
        </div>
      </div>
    </FadeIn>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-line px-3 py-3 transition hover:bg-canvas">
      <span>
        <span className="block text-sm font-medium text-ink">{label}</span>
        <span className="block text-xs text-muted">{description}</span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 rounded-full transition",
          checked ? "bg-brand" : "bg-line",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition",
            checked ? "left-5" : "left-0.5",
          )}
        />
      </button>
    </label>
  );
}
