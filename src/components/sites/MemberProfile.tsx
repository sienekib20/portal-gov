"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useUi } from "@/components/providers/UiProvider";
import type { Member } from "@/lib/data";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  Briefcase,
  Building2,
  CalendarDays,
  Copy,
  Mail,
  MapPin,
  Phone,
  Smartphone,
} from "lucide-react";

function Field({
  icon: Icon,
  label,
  value,
  href,
  onCopy,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value?: string;
  href?: string;
  onCopy?: () => void;
}) {
  const empty = !value;

  return (
    <div className="rounded-lg border border-line bg-canvas/50 px-3 py-3">
      <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      {empty ? (
        <p className="text-sm italic text-muted">Não disponível</p>
      ) : href ? (
        <div className="flex items-center gap-2">
          <a
            href={href}
            className="min-w-0 flex-1 truncate text-sm font-medium text-brand hover:underline"
          >
            {value}
          </a>
          {onCopy && (
            <button
              onClick={onCopy}
              className="rounded-md p-1.5 text-muted transition hover:bg-surface hover:text-brand"
              aria-label={`Copiar ${label}`}
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ) : (
        <p className="text-sm font-medium text-ink">{value}</p>
      )}
    </div>
  );
}

export function MemberProfile({ member }: { member: Member }) {
  const { toast } = useUi();

  const copy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast(`${label} copiado`);
    } catch {
      toast("Não foi possível copiar");
    }
  };

  const statusTone =
    member.status === "Online"
      ? "success"
      : member.status === "Ausente"
        ? "accent"
        : "muted";

  return (
    <motion.section
      key={member.id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-b border-line bg-surface p-3 md:p-4"
    >
      <div className="rounded-xl border border-line bg-gradient-to-br from-accent-soft/80 to-white p-4 md:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-brand text-xl font-bold text-white shadow-sm">
            {member.initials}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-ink md:text-2xl">
                  {member.name}
                </h2>
                <p className="mt-0.5 text-sm text-muted">
                  {member.jobTitle || member.role}
                  {member.department ? ` · ${member.department}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge tone="brand">{member.role}</Badge>
                {member.status && (
                  <Badge tone={statusTone}>
                    <span
                      className={cn(
                        "mr-1 inline-block h-1.5 w-1.5 rounded-full",
                        member.status === "Online" && "bg-success",
                        member.status === "Ausente" && "bg-accent",
                        member.status === "Offline" && "bg-muted",
                      )}
                    />
                    {member.status}
                  </Badge>
                )}
              </div>
            </div>

            {member.bio && (
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">
                {member.bio}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {member.email && (
                <a href={`mailto:${member.email}`}>
                  <Button size="sm">
                    <Mail className="h-3.5 w-3.5" />
                    Enviar email
                  </Button>
                </a>
              )}
              {member.phone && (
                <a href={`tel:${member.phone.replace(/\s/g, "")}`}>
                  <Button variant="secondary" size="sm">
                    <Phone className="h-3.5 w-3.5" />
                    Ligar
                  </Button>
                </a>
              )}
              {member.mobile && (
                <a href={`tel:${member.mobile.replace(/\s/g, "")}`}>
                  <Button variant="secondary" size="sm">
                    <Smartphone className="h-3.5 w-3.5" />
                    Telemóvel
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          <Field
            icon={Mail}
            label="Email"
            value={member.email}
            href={member.email ? `mailto:${member.email}` : undefined}
            onCopy={
              member.email
                ? () => copy(member.email!, "Email")
                : undefined
            }
          />
          <Field
            icon={Phone}
            label="Telefone"
            value={member.phone}
            href={
              member.phone
                ? `tel:${member.phone.replace(/\s/g, "")}`
                : undefined
            }
            onCopy={
              member.phone
                ? () => copy(member.phone!, "Telefone")
                : undefined
            }
          />
          <Field
            icon={Smartphone}
            label="Telemóvel"
            value={member.mobile}
            href={
              member.mobile
                ? `tel:${member.mobile.replace(/\s/g, "")}`
                : undefined
            }
            onCopy={
              member.mobile
                ? () => copy(member.mobile!, "Telemóvel")
                : undefined
            }
          />
          <Field icon={Briefcase} label="Cargo" value={member.jobTitle} />
          <Field
            icon={Building2}
            label="Departamento"
            value={member.department}
          />
          <Field icon={MapPin} label="Localização" value={member.location} />
          <Field
            icon={CalendarDays}
            label="Membro desde"
            value={member.joinedAt}
          />
        </div>
      </div>
    </motion.section>
  );
}
