import type { FileItem } from "@/lib/data";

export type DocSection = {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: { headers: string[]; rows: string[][] };
};

export type DocumentContent = {
  title: string;
  subtitle?: string;
  meta?: string;
  sections: DocSection[];
};

const byName: Record<string, DocumentContent> = {
  "Calendário trabalho Dezembro.docx": {
    title: "Calendário de Trabalho — Dezembro",
    subtitle: "Direcção de Administração e Sistemas de Informação",
    meta: "Documento interno · gov.ao",
    sections: [
      {
        heading: "1. Objectivo",
        paragraphs: [
          "Este calendário define as actividades prioritárias da equipa para o mês de Dezembro, incluindo fechos de processos, sessões de assinatura digital e reuniões de acompanhamento.",
        ],
      },
      {
        heading: "2. Cronograma",
        table: {
          headers: ["Semana", "Actividade", "Responsável", "Estado"],
          rows: [
            ["01–05", "Fecho de despachos pendentes", "DASSI", "Concluído"],
            ["08–12", "Validação de assinaturas Q4", "Jurídico", "Em curso"],
            ["15–19", "Revisão do relatório anual", "Planeamento", "Agendado"],
            ["22–26", "Arquivo e partilha final", "Arquivo", "Pendente"],
          ],
        },
      },
      {
        heading: "3. Notas",
        bullets: [
          "Documentos com prioridade Alta devem ser tratados até dia 12.",
          "Sessões de assinatura digital às terças e quintas, 10h00.",
          "Qualquer alteração deve ser registada no portal Doc.",
        ],
      },
      {
        paragraphs: [
          "Aprovado para circulação interna. Em caso de dúvida, contactar o administrador do site DASSI.",
        ],
      },
    ],
  },
  "Lista assinaturas Q1.pdf": {
    title: "Lista de Assinaturas — 1.º Trimestre",
    subtitle: "Processo de assinatura digital",
    meta: "PDF oficial · Confidencial",
    sections: [
      {
        heading: "Documentos a assinar",
        paragraphs: [
          "Segue a lista consolidada dos documentos submetidos para assinatura digital no primeiro trimestre.",
        ],
        table: {
          headers: ["N.º", "Documento", "Assinante", "Prazo"],
          rows: [
            ["01", "Despacho de aprovisionamento", "Director Geral", "05/08"],
            ["02", "Contrato de serviços TI", "Jurídico", "08/08"],
            ["03", "Acta da reunião Q1", "Secretariado", "12/08"],
            ["04", "Mapa de férias", "RH", "15/08"],
          ],
        },
      },
      {
        heading: "Observações",
        bullets: [
          "Assinatura com certificado digital gov.ao.",
          "Após assinatura, o ficheiro fica disponível em Partilhados.",
        ],
      },
    ],
  },
  "Plano Operacional 2026.pdf": {
    title: "Plano Operacional 2026",
    subtitle: "Linhas de acção e indicadores",
    meta: "PDF · Versão de trabalho",
    sections: [
      {
        heading: "Enquadramento",
        paragraphs: [
          "O Plano Operacional 2026 estabelece as prioridades de modernização documental, interoperabilidade e atendimento digital no âmbito da administração pública.",
        ],
      },
      {
        heading: "Eixos prioritários",
        bullets: [
          "Digitalização e arquivo electrónico",
          "Fluxos de despacho e assinatura",
          "Formação contínua das equipas",
          "Monitorização de prazos e indicadores",
        ],
      },
      {
        heading: "Indicadores",
        table: {
          headers: ["Indicador", "Meta 2026", "Unidade"],
          rows: [
            ["Processos digitalizados", "85%", "%"],
            ["Tempo médio de despacho", "≤ 5", "dias"],
            ["Assinaturas digitais", "12 000", "unidades"],
          ],
        },
      },
    ],
  },
  "Relatório Transformação Digital.xlsx": {
    title: "Relatório — Transformação Digital",
    subtitle: "Folha de indicadores",
    meta: "Folha de cálculo · XLSX",
    sections: [
      {
        table: {
          headers: ["Área", "Iniciativa", "Progresso", "Responsável"],
          rows: [
            ["Documentos", "Portal Doc", "78%", "DASSI"],
            ["Assinatura", "Certificado digital", "64%", "TI"],
            ["Arquivo", "Repositório partilhado", "51%", "Arquivo"],
            ["Formação", "Sessões mensais", "90%", "RH"],
            ["Atendimento", "Balcão digital", "42%", "Atendimento"],
          ],
        },
      },
    ],
  },
};

function fallbackContent(item: FileItem): DocumentContent {
  const baseTitle = item.name.replace(/\.[^.]+$/, "");
  return {
    title: baseTitle,
    subtitle: item.description || "Documento partilhado no portal Doc",
    meta: `${item.type.toUpperCase()} · ${item.size || "—"} · ${item.author}`,
    sections: [
      {
        heading: "Conteúdo",
        paragraphs: [
          `Este é o conteúdo de “${item.name}”, aberto directamente no visualizador do Doc.`,
          "Quando o backend estiver ligado, o ficheiro real será carregado aqui (ONLYOFFICE / PDF.js). Nesta demo, o documento abre de imediato com conteúdo legível.",
        ],
      },
      {
        heading: "Metadados",
        bullets: [
          `Autor: ${item.author}`,
          `Modificado: ${item.modified}`,
          `Tamanho: ${item.size || "—"}`,
          ...(item.tags?.length ? [`Marcas: ${item.tags.join(", ")}`] : []),
        ],
      },
      {
        heading: "Próximos passos",
        paragraphs: [
          "Pode descarregar, partilhar ou iniciar um fluxo de trabalho a partir deste documento.",
        ],
      },
    ],
  };
}

export function getDocumentContent(item: FileItem): DocumentContent {
  return byName[item.name] ?? fallbackContent(item);
}
