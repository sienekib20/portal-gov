export type FileItem = {
  id: string;
  name: string;
  type: "folder" | "docx" | "pdf" | "xlsx" | "image";
  modified: string;
  author: string;
  size?: string;
  description?: string;
  tags?: string[];
  likes?: number;
  comments?: number;
  favorite?: boolean;
};

export type Member = {
  id: string;
  name: string;
  role: "Administrador" | "Colaborador" | "Leitor";
  initials: string;
  email?: string;
  phone?: string;
  mobile?: string;
  department?: string;
  jobTitle?: string;
  location?: string;
  status?: "Online" | "Ausente" | "Offline";
  joinedAt?: string;
  bio?: string;
};

export type Task = {
  id: string;
  description: string;
  type: string;
  startDate: string;
  dueDate: string;
  deadline: string;
  priority: "Alta" | "Média" | "Baixa";
  status: "Ativo" | "Concluído";
};

export type Workflow = {
  id: string;
  name: string;
  type: string;
  started: string;
  deadline: string;
  priority: "Alta" | "Média" | "Baixa";
  status: "Ativo" | "Concluído" | "Atrasado";
};

export type Site = {
  id: string;
  name: string;
  privacy: "Privado" | "Público";
  members: number;
  lastActivity: string;
};

export const currentUser = {
  name: "Sienekib",
  initials: "SK",
  email: "sienekib@ima.gov.ao",
  phone: "+244 923 100 800",
  role: "Administrador",
};

export const sites: Site[] = [
  {
    id: "dtd",
    name: "Departamento de Transformação Digital e Desenvolvimento",
    privacy: "Privado",
    members: 22,
    lastActivity: "há 2 horas",
  },
  {
    id: "dassi",
    name: "DASSI",
    privacy: "Privado",
    members: 14,
    lastActivity: "há 1 dia",
  },
];

export const myFiles: FileItem[] = [];

export const sharedFolders: FileItem[] = [
  {
    id: "1",
    name: "Actividade Solidaria de Final do Ano",
    type: "folder",
    modified: "Modificado 8 meses atrás",
    author: "braulio.euclides@ima.gov.ao",
    description: "Materiais e registos da actividade solidária",
    tags: [],
    likes: 0,
    comments: 2,
  },
  {
    id: "2",
    name: "Assinaturas 2026",
    type: "folder",
    modified: "Modificado há 3 semanas",
    author: "altair.fonseca@ima.gov.ao",
    description: "Documentos para assinatura digital",
    tags: ["oficial"],
    likes: 4,
    comments: 1,
    favorite: true,
  },
  {
    id: "3",
    name: "DASSI",
    type: "folder",
    modified: "Modificado há 2 dias",
    author: "helio.fila@ima.gov.ao",
    description: "Pasta partilhada do departamento DASSI",
    tags: ["departamento"],
    likes: 8,
    comments: 5,
  },
  {
    id: "4",
    name: "DMAGE",
    type: "folder",
    modified: "Modificado há 1 mês",
    author: "bolisia.almeida@ima.gov.ao",
    description: "Documentação DMAGE",
    likes: 1,
    comments: 0,
  },
  {
    id: "5",
    name: "Logotipos",
    type: "folder",
    modified: "Modificado há 5 meses",
    author: "sienekib@ima.gov.ao",
    description: "Identidade visual e assets",
    tags: ["design"],
    likes: 12,
    comments: 3,
    favorite: true,
  },
  {
    id: "6",
    name: "Manuais",
    type: "folder",
    modified: "Modificado há 2 meses",
    author: "braulio.euclides@ima.gov.ao",
    description: "Manuais operacionais e procedimentos",
    likes: 6,
    comments: 4,
  },
];

export const dassiFiles: FileItem[] = [
  {
    id: "d1",
    name: "Calendário trabalho Dezembro.docx",
    type: "docx",
    modified: "Modificado há mais de 4 anos",
    author: "braulio.euclides@ima.gov.ao",
    size: "116 KB",
    description: "Sem descrição",
    likes: 2,
    comments: 1,
  },
  {
    id: "d2",
    name: "Plano Operacional 2026.pdf",
    type: "pdf",
    modified: "Modificado há 3 semanas",
    author: "helio.fila@ima.gov.ao",
    size: "2.4 MB",
    description: "Plano anual de actividades",
    tags: ["planeamento"],
    likes: 9,
    comments: 4,
    favorite: true,
  },
  {
    id: "d3",
    name: "Relatório Transformação Digital.xlsx",
    type: "xlsx",
    modified: "Modificado há 5 dias",
    author: "altair.fonseca@ima.gov.ao",
    size: "840 KB",
    description: "Indicadores e métricas do trimestre",
    likes: 5,
    comments: 2,
  },
];

export const members: Member[] = [
  {
    id: "1",
    name: "Hélio Fila",
    role: "Administrador",
    initials: "HF",
    email: "helio.fila@ima.gov.ao",
    phone: "+244 222 334 100",
    mobile: "+244 923 111 220",
    department: "Transformação Digital",
    jobTitle: "Director de Departamento",
    location: "Luanda, Angola",
    status: "Online",
    joinedAt: "12/01/2020",
    bio: "Responsável pela estratégia digital institucional.",
  },
  {
    id: "2",
    name: "Altair Fonseca",
    role: "Colaborador",
    email: "altair.fonseca@ima.gov.ao",
    phone: "+244 222 334 145",
    mobile: "+244 924 332 110",
    department: "Transformação Digital",
    jobTitle: "Analista de Sistemas",
    location: "Luanda, Angola",
    status: "Online",
    joinedAt: "03/05/2021",
    initials: "AF",
  },
  {
    id: "3",
    name: "Bolisia Almeida",
    role: "Leitor",
    email: "bolisia.almeida@ima.gov.ao",
    department: "DMAGE",
    jobTitle: "Técnica de Arquivo",
    location: "Luanda, Angola",
    status: "Ausente",
    joinedAt: "18/09/2022",
    initials: "BA",
  },
  {
    id: "4",
    name: "Braulio Euclides",
    role: "Colaborador",
    email: "braulio.euclides@ima.gov.ao",
    phone: "+244 222 334 188",
    mobile: "+244 912 778 334",
    department: "Transformação Digital",
    jobTitle: "Gestor Documental",
    location: "Luanda, Angola",
    status: "Online",
    joinedAt: "22/02/2019",
    initials: "BE",
  },
  {
    id: "5",
    name: "Carla Mendes",
    role: "Colaborador",
    email: "carla.mendes@ima.gov.ao",
    mobile: "+244 935 441 209",
    department: "Comunicação",
    jobTitle: "Designer",
    location: "Luanda, Angola",
    status: "Offline",
    joinedAt: "10/11/2023",
    initials: "CM",
  },
  {
    id: "6",
    name: "Daniel Rocha",
    role: "Leitor",
    email: "daniel.rocha@ima.gov.ao",
    phone: "+244 222 334 201",
    department: "Administração",
    jobTitle: "Assistente Administrativo",
    location: "Benguela, Angola",
    status: "Online",
    joinedAt: "07/07/2024",
    initials: "DR",
    bio: "Acesso de leitura às pastas partilhadas do departamento.",
  },
  {
    id: "7",
    name: "Elena Santos",
    role: "Colaborador",
    email: "elena.santos@ima.gov.ao",
    phone: "+244 222 334 176",
    mobile: "+244 926 550 018",
    department: "Transformação Digital",
    jobTitle: "Product Owner",
    location: "Luanda, Angola",
    status: "Ausente",
    joinedAt: "14/03/2022",
    initials: "ES",
  },
  {
    id: "8",
    name: "Sienekib",
    role: "Administrador",
    email: "sienekib@ima.gov.ao",
    phone: "+244 222 334 099",
    mobile: "+244 923 100 800",
    department: "Transformação Digital",
    jobTitle: "Engenheiro de Software",
    location: "Luanda, Angola",
    status: "Online",
    joinedAt: "01/08/2021",
    initials: "SK",
    bio: "Administrador do portal Doc e dos fluxos de trabalho.",
  },
  {
    id: "9",
    name: "Fátima Nunes",
    role: "Colaborador",
    email: "fatima.nunes@ima.gov.ao",
    mobile: "+244 931 220 447",
    department: "Jurídico",
    jobTitle: "Assessora Jurídica",
    location: "Luanda, Angola",
    status: "Offline",
    joinedAt: "29/01/2023",
    initials: "FN",
  },
  {
    id: "10",
    name: "Gabriel Pinto",
    role: "Leitor",
    email: "gabriel.pinto@ima.gov.ao",
    department: "Planeamento",
    location: "Huambo, Angola",
    status: "Offline",
    joinedAt: "15/06/2024",
    initials: "GP",
  },
  {
    id: "11",
    name: "Inês Costa",
    role: "Colaborador",
    email: "ines.costa@ima.gov.ao",
    phone: "+244 222 334 155",
    mobile: "+244 922 889 001",
    department: "Transformação Digital",
    jobTitle: "Analista de Dados",
    location: "Luanda, Angola",
    status: "Online",
    joinedAt: "04/04/2022",
    initials: "IC",
  },
  {
    id: "12",
    name: "João Mateus",
    role: "Leitor",
    email: "joao.mateus@ima.gov.ao",
    phone: "+244 222 334 210",
    department: "Recursos Humanos",
    jobTitle: "Técnico de RH",
    location: "Luanda, Angola",
    status: "Ausente",
    joinedAt: "20/10/2023",
    initials: "JM",
  },
];

export const tasks: Task[] = [
  {
    id: "t1",
    description: "Revisão do despacho de aprovisionamento",
    type: "Despacho/Tratamento",
    startDate: "28/07/2026",
    dueDate: "—",
    deadline: "05/08/2026",
    priority: "Alta",
    status: "Ativo",
  },
  {
    id: "t2",
    description: "Validação de documentos para assinatura",
    type: "Assinatura Digital",
    startDate: "01/08/2026",
    dueDate: "—",
    deadline: "08/08/2026",
    priority: "Média",
    status: "Ativo",
  },
  {
    id: "t3",
    description: "Aprovação do relatório trimestral",
    type: "Aprovação",
    startDate: "20/07/2026",
    dueDate: "30/07/2026",
    deadline: "30/07/2026",
    priority: "Baixa",
    status: "Concluído",
  },
];

export const workflows: Workflow[] = [
  {
    id: "w1",
    name: "Despacho — Aquisição de equipamentos TI",
    type: "Despacho/Tratamento",
    started: "há 3 dias",
    deadline: "Amanhã",
    priority: "Alta",
    status: "Ativo",
  },
  {
    id: "w2",
    name: "Tratamento — Pedido de acesso a pasta partilhada",
    type: "Despacho/Tratamento",
    started: "há 1 semana",
    deadline: "Sem data",
    priority: "Média",
    status: "Ativo",
  },
];

export const activities = [
  {
    id: "a1",
    user: "Hélio Fila",
    action: "actualizou",
    target: "Plano Operacional 2026.pdf",
    time: "há 2 horas",
    kind: "documento" as const,
    daysAgo: 0,
  },
  {
    id: "a2",
    user: "Altair Fonseca",
    action: "comentou em",
    target: "Calendário trabalho Dezembro.docx",
    time: "há 5 horas",
    kind: "documento" as const,
    daysAgo: 0,
  },
  {
    id: "a3",
    user: "Bolisia Almeida",
    action: "adicionou à pasta",
    target: "Assinaturas 2026",
    time: "ontem",
    kind: "pasta" as const,
    daysAgo: 1,
  },
  {
    id: "a4",
    user: "Sienekib",
    action: "marcou como favorito",
    target: "Logotipos",
    time: "há 2 dias",
    kind: "pasta" as const,
    daysAgo: 2,
  },
];

export const notifications = [
  {
    id: "n1",
    title: "Nova tarefa atribuída",
    body: "Revisão do despacho de aprovisionamento",
    time: "há 20 min",
  },
  {
    id: "n2",
    title: "Documento partilhado",
    body: "Plano Operacional 2026.pdf",
    time: "há 2 horas",
  },
  {
    id: "n3",
    title: "Fluxo actualizado",
    body: "Aquisição de equipamentos TI",
    time: "ontem",
  },
];

export const sidebarShared = [
  "Actividade Solidaria de Final do Ano",
  "Assinaturas 2026",
  "DASSI",
  "DMAGE",
  "Logotipos",
  "Manuais",
];
