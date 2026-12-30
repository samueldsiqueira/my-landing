# Samuel D' Siqueira — portfólio

Duas páginas:

- **`/`, a landing page:** serviços, experiência, projetos e contato. Escura e editorial, sobre um
  fundo de fliperama que se pode jogar e visitantes em linha vetorial que entram pelas laterais.
- **`/jogo`, a Jornada de Samuel:** a carreira contada como um jogo de plataforma em pixel art. Cada emprego é uma
  missão curta, que sempre dá para pular. A mesma história em texto está em `/jogo/texto`.

- **Stack:** Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript.
- **Jogo:** canvas 2D sem biblioteca; React só para placar, falas e botões. Arte em pixel desenhada em código
  (`npm run sprites`).
- **Como funciona e como editar:** [`docs/LANDING.md`](docs/LANDING.md) e [`docs/GAME.md`](docs/GAME.md).

## Rodando

```bash
npm install
cp .env.example .env.local   # opcional: projetos da Vercel
npm run dev
```

Scripts: `npm run build`, `npm start`, `npm run lint`, `npm run typecheck`, `npm run test:e2e`,
`npm run sprites` (regenera toda a pixel art em `public/play` e
`public/landing`), `npm run photo` (recorta e colore a
foto da landing).

## Projetos da Vercel

A landing (seis por página) e o mural do acampamento, no fim do jogo, listam os projetos da sua conta na Vercel, buscados **no servidor** e
atualizados a cada hora (ISR). O token nunca vai para o navegador.

1. Crie um token em <https://vercel.com/account/tokens> com leitura de projetos e deployments.
2. Defina `VERCEL_API_TOKEN` (e `VERCEL_TEAM_ID`, se for conta de time) nas variáveis do projeto
   na Vercel e/ou em `.env.local`. **Não use o prefixo `NEXT_PUBLIC_`.**
3. Opcional: ajuste títulos, descrições, ordem ou oculte projetos em `src/content/projects.ts`.

Sem token, ou sem nenhum projeto no ar, a landing e a versão em texto não mostram a seção de projetos, e o mural do jogo aponta para o GitHub. Com um token válido, tudo volta sozinho no próximo deploy. Para testar o mural sem rede, gere o build com `PROJECTS_FIXTURE=1` (projetos de exemplo) ou
`PROJECTS_FIXTURE=error` (falha da API); nunca defina essa variável em produção.

## Conteúdo

Cargos, experiências, tecnologias e contatos ficam em `src/content/profile.ts` e valem para as duas
páginas. Os serviços ficam em `src/content/services.ts`, os outros textos da landing em
`src/content/landing.ts` e os lugares e tarefas da jornada em `src/content/journey.ts`. A duração de cada emprego é calculada
automaticamente a partir das datas.

## O jogo de outros jeitos

- **Em texto:** `/jogo/texto`. Funciona sem JavaScript e imprime bem.
- **Direto num lugar:** `/jogo#indra`, `/jogo#tim`, `/jogo#senai`...
- **Movimento reduzido:** segue `prefers-reduced-motion` ou o botão "Pausar animações" da landing.
