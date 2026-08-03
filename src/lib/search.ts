import {
  members,
  sharedFolders,
  dassiFiles,
  sites,
  tasks,
  workflows,
} from "@/lib/data";

export type SearchHit = {
  id: string;
  label: string;
  subtitle: string;
  href: string;
  type: "ficheiro" | "pasta" | "site" | "membro" | "tarefa" | "fluxo";
  score: number;
};

export const trendingSearches = [
  "DASSI",
  "Plano Operacional",
  "Assinaturas 2026",
  "Hélio Fila",
  "Despacho",
  "Logotipos",
];

export function searchAll(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const hits: SearchHit[] = [];

  for (const site of sites) {
    if (site.name.toLowerCase().includes(q)) {
      hits.push({
        id: `site-${site.id}`,
        label: site.name,
        subtitle: `${site.privacy} · ${site.members} membros`,
        href: "/sites",
        type: "site",
        score: site.name.toLowerCase().startsWith(q) ? 10 : 6,
      });
    }
  }

  for (const folder of sharedFolders) {
    if (folder.name.toLowerCase().includes(q)) {
      hits.push({
        id: `folder-${folder.id}`,
        label: folder.name,
        subtitle: folder.description || "Pasta partilhada",
        href: `/partilhados?pasta=${encodeURIComponent(folder.name)}`,
        type: "pasta",
        score: folder.name.toLowerCase().startsWith(q) ? 9 : 5,
      });
    }
  }

  for (const file of dassiFiles) {
    if (file.name.toLowerCase().includes(q)) {
      hits.push({
        id: `file-${file.id}`,
        label: file.name,
        subtitle: file.size || "Documento",
        href: `/partilhados?pasta=DASSI&file=${file.id}`,
        type: "ficheiro",
        score: file.name.toLowerCase().startsWith(q) ? 8 : 4,
      });
    }
  }

  for (const member of members) {
    const blob = `${member.name} ${member.email ?? ""} ${member.department ?? ""}`.toLowerCase();
    if (blob.includes(q)) {
      hits.push({
        id: `member-${member.id}`,
        label: member.name,
        subtitle: member.email || member.role,
        href: "/sites",
        type: "membro",
        score: member.name.toLowerCase().startsWith(q) ? 8 : 4,
      });
    }
  }

  for (const task of tasks) {
    if (
      task.description.toLowerCase().includes(q) ||
      task.type.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `task-${task.id}`,
        label: task.description,
        subtitle: `${task.type} · ${task.status}`,
        href: "/tarefas",
        type: "tarefa",
        score: 3,
      });
    }
  }

  for (const flow of workflows) {
    if (flow.name.toLowerCase().includes(q)) {
      hits.push({
        id: `flow-${flow.id}`,
        label: flow.name,
        subtitle: `${flow.type} · ${flow.status}`,
        href: "/fluxos",
        type: "fluxo",
        score: 3,
      });
    }
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, 10);
}
