# Portal gov.ao — Interface moderna

Redesign standalone da experiência de documentos, sites, tarefas e fluxos — fora do Nextcloud, pronto para integração posterior.

## Stack

- **Next.js 16** (App Router)
- **Tailwind CSS 4**
- **Framer Motion** (transições, stagger, layout animations)
- **Lenis** (scroll suave)
- **Lucide React** (ícones)

## Páginas

| Rota | Conteúdo |
|------|----------|
| `/` | Página inicial (sites, assinatura, fluxos, actividades) |
| `/ficheiros` | Meus ficheiros + dropzone de upload |
| `/partilhados` | Ficheiros partilhados / pasta DASSI |
| `/sites` | Painel do site, biblioteca e membros |
| `/tarefas` | Minhas tarefas com filtros |
| `/fluxos` | Fluxos de trabalho que iniciei |

## Desenvolvimento

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).
