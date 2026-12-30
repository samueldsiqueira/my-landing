# Landing page profissional, com o jogo em `/jogo`

## Contexto
Hoje o link abre direto no jogo. O Samuel quer um site **sobre ele, profissional**: uma landing
page que venda os serviços e mostre a experiência, com o jogo como opção. A aparência deve
combinar com o jogo, com design totalmente diferente.

**Para quem:** primeiro, quem quer contratar um projeto; depois, recrutadores.
**Sucesso:** em poucos segundos a pessoa entende o que ele faz, vê prova e abre uma conversa.

### O que o Samuel decidiu
- Serviços: automação de processos, integração de sistemas, sites e sistemas web, agentes de IA.
- A landing abre primeiro (`/`); o jogo é um convite dentro dela e ganha endereço próprio.
- Visual escuro e editorial: roxo-noite, letras grandes, ciano e dourado, **com pixel art 8-bit
  aparecendo pelo site de forma aleatória e sumindo**.
- WhatsApp **(22) 99233-5107**, na landing e no jogo.
- Foto dele em tons de roxo, fundo recortado, que se desfaz em pixels, vira o mago e volta.
- Projetos: **todos os da Vercel**, automático, nome e link, **com paginação**.
- **Pedra Negra Agrosystems:** startup que ele fundou com dois amigos. Só informações por alto.
- Ordem da experiência: Indra → TIM → hoje SENAI. Suporte desde 2014.

### O que seria um fracasso
- Inventar serviço, cargo, cliente, depoimento, número, prazo, preço ou método de trabalho.
  Consultoria é uma atividade, sem cargo, data nem empresa. O único **emprego** atual é o SENAI; a
  Pedra Negra é a startup dele e aparece separada.
- Publicar algo interno da Pedra Negra.
- Pixel art cobrindo texto ou botão, distraindo da leitura ou pesando no celular.
- A landing parecer o jogo com outra cor, ou o jogo perder alguma função.

### Caminhos considerados
1. **Landing primeiro, jogo em `/jogo`** — escolhido: a oferta aparece na hora e o jogo vira prova.
2. Tela "Escolha seu caminho" — charmosa, mas um clique antes da oferta e página vazia no Google.
3. Jogo dentro da landing — impressiona, mas disputa atenção, pesa e briga com a rolagem.

## A página (`/`)

```
Samuel D' Siqueira        Serviços  Experiência  Projetos  [Jogar]
------------------------------------------------------------------
Faço seus sistemas conversarem e tiro               +-----------+
o trabalho repetitivo das suas mãos.                | foto <->  |
Sou Samuel D' Siqueira, desenvolvedor e ...         |   mago    |
[Falar no WhatsApp]  Jogar minha história           +-----------+
------------------------------------------------------------------
Automação de processos     o que muda para você       (slime)
Integração de sistemas     já fiz / faço hoje
Sites e sistemas web       tecnologias
Agentes de IA              Falar sobre isto ->
------------------------------------------------------------------
2014 Indra  ------->  2022 TIM  ------->  2024 SENAI, hoje
Formação · Tecnologias                                 (coruja)
------------------------------------------------------------------
Pedra Negra Agrosystems, a startup que cofundei
------------------------------------------------------------------
Projetos     nome ......... abrir     nome ......... abrir
             < 1 2 3 >
------------------------------------------------------------------
Prefere jogar?   [cena do jogo]   Jogar minha história
------------------------------------------------------------------
Me conte o que você quer resolver.   [WhatsApp] e-mail LinkedIn
```

### Textos
- **Título:** "Faço seus sistemas conversarem e tiro o trabalho repetitivo das suas mãos."
- **Apoio:** "Sou Samuel D' Siqueira, desenvolvedor e Analista de Sistemas no SENAI Soluções
  Digitais. Como consultor, crio automações, integrações, sistemas web e agentes de IA."
- **Automação de processos** — "Tarefas que alguém repete todo dia, como copiar dados entre
  telas, baixar relatórios e preencher formulários, passam a rodar sozinhas." *Já fiz:* na TIM,
  automatizei processos legados da engenharia de telecomunicações. *Com:* Python, JavaScript,
  Playwright, Puppeteer, Selenium.
- **Integração de sistemas** — "Dois sistemas que não se falam passam a trocar dados direto, sem
  planilha no meio." *Faço hoje:* no SENAI Soluções Digitais, integração entre plataformas em
  sistemas da área da saúde. *Com:* Node.js, FastAPI, RabbitMQ, PostgreSQL.
- **Sites e sistemas web** — "Do levantamento de requisitos ao sistema no ar." *Veja:* este site e
  o jogo que vive nele. *Com:* TypeScript, React, Next.js, Node.js.
- **Agentes de IA** — "Agentes ligados aos seus sistemas, para tirar etapas manuais de um
  processo." *Veja:* este site foi construído com o Claude Code, comigo definindo o que fazer e
  validando cada entrega. *Com:* Claude Code, Gemini, Kiro, Antigravity.
- **Experiência:**
  - 2014 · Indra · Suporte técnico e, a partir de dez/2017, suporte nível 2. **Mais de 20**
    requisições por dia, de usuários no Brasil, na América Latina, nos EUA e na Europa.
  - 2022 · TIM Brasil · Estágio em desenvolvimento de software. Automações com Python e JavaScript.
  - 2024, hoje · SENAI Soluções Digitais · Analista de Sistemas. Saúde: requisitos, integrações e
    evolução de sistemas. Educação, em 2026: Moodle, realidade virtual e simuladores em Unity.
  - Formação: Tecnologia em ADS, Universidade Candido Mendes, fev/2022 – jul/2024 (sem escrever
    "graduado"). Tecnologias: lista compacta de `skillGroups`.
- **Pedra Negra:** "Startup que fundei com dois sócios. Criamos tecnologia para o campo." e três
  temas em desenvolvimento. Os projetos são privados: nada além do tema de cada um.
- **Contato:** "Me conte o que você quer resolver." WhatsApp, copiar e-mail, LinkedIn, GitHub.

Cada serviço tem "Falar sobre …", que abre o WhatsApp com a mensagem já escrita sobre aquele
serviço (`wa.me/5522992335107?text=…`).

**Fontes:** `src/content`, as respostas dele nesta conversa e o PDF do LinkedIn que ele mandou, de
onde vêm: Suporte Técnico dez/2014 – jul/2022; Nível 2 dez/2017 – jul/2022; "mais de 20 requisições
diariamente"; "mais de 20 atendimentos diariamente"; Vue.js, PHP, Puppeteer, SQL Server.

### Aparência
- Fundo roxo-noite, texto claro e fios finos entre blocos. **Dourado só no botão do WhatsApp**;
  ciano nos links e no "hoje". Cores de `scripts/pixel/palette.mjs`.
- Letras: Bricolage Grotesque nos títulos (muito grandes, à esquerda) e Instrument Sans no texto.
  A fonte pixel do jogo só aparece no convite para jogar.
- Serviços são linhas de página inteira, como um índice, sem cartões e sem numeração.
- A experiência é um caminho horizontal com os anos grandes; no celular, vertical.

### Pixel art que aparece e some
- **Lugares reservados** em áreas vazias (ao lado de títulos, entre seções). A posição já é
  prevista, então nada cobre texto nem empurra a página.
- A cada 4–9 s sorteia um lugar visível na tela e um personagem: slime, coruja, robô, orbe, fogueira,
  headset, grimório, moeda de XP ou o mago saindo do portal. Ele se monta em pixels, fica 3–6 s
  animado e se desfaz. No máximo 2 por vez, 1 no celular. Pausa com a aba escondida.
- **Foto:** a cada ~10 s se desfaz em pixels, vira o retrato do mago por ~3 s e volta.
- Um controle pequeno "Pausar animações" no rodapé, que usa a mesma escolha salva do jogo
  (`stage:motion`). Com movimento reduzido ou sem JavaScript: foto parada e nenhuma aparição.
- Tudo decorativo (`aria-hidden`, sem capturar clique).

### Projetos da Vercel
- Todos, menos este site. Título e link; sem "Ver código", que nem sempre leva a um repositório público.
- **Paginação em dois lugares:** na API, `getProjects()` hoje lê só os 100 primeiros e passa a
  seguir `pagination.next`; na tela, 6 por página com anterior, próxima e números. Todos vêm no HTML,
  então sem JavaScript aparece a lista inteira.
- Para esconder um projeto, basta `hidden: true` em `src/content/projects.ts`.
- Sem token ou com erro na API: a seção mostra o jogo e o link do GitHub.

## O jogo (`/jogo`)
Continua igual, com teleporte, atalhos e "Ver em uma página". Muda:
- Ganha o link **"Perfil profissional"**, que leva a `/`: na barra do desktop, no mapa do celular e na
  barra da página única (é a que aparece sem JavaScript).
- "Jogar a jornada" passa a apontar para `/jogo` (hoje é `./`, que cairia na landing).
- Links antigos seguem funcionando: `/#senai`, `/#grimorio` etc. levam a `/jogo#…`, e
  `/?modo=leitura` redireciona. `#contato`, `#projetos` e `#experiencia` ficam na landing.
- Recebe os dados corrigidos abaixo.

## Dados corrigidos — `src/content/profile.ts` (valem para as duas páginas)
- WhatsApp: `(22) 99233-5107` e `https://wa.me/5522992335107`.
- Indra: início `2014-12` e novo campo `roles` com Suporte Técnico (dez/2014) e Nível 2 (dez/2017).
  O período vira 7 anos e 8 meses sem inventar data de promoção.
- `printout` ("Desde 2017") não é usado em lugar nenhum: remover.
- Tecnologias que já estão no currículo: PHP, Vue.js, Puppeteer, SQL Server.

## Como construir
1. **Rotas:** dois layouts raiz por grupo, `src/app/(site)/` (`/`) e `src/app/(jogo)/jogo/`
   (`/jogo`), cada um com seu `<html>`, fontes, metadados e CSS. O `bootScript` e o `globals.css`
   atual vão só para o jogo. Links entre as páginas são `<a>` comuns (carga completa).
   Redirecionamento em `next.config.mjs` (`has: query modo`) e script mínimo na landing para as
   âncoras antigas, com os ids das etapas **e** o `aliasMap` de `src/lib/boot.ts`, conferindo antes as
   três que ficam. Conferir o 404 e os ícones.
2. **Conteúdo:** `src/content/services.ts` (novo), as correções em `profile.ts` e `Panels.tsx`
   mostrando `roles`; paginação da API em `src/lib/vercel.ts`.
3. **Arte:** `scripts/photo/build.mjs` gera `public/landing/samuel.webp` a partir de
   `assets-src/samuel.jpg`, com `sharp` como dependência de desenvolvimento e uma máscara feita à mão
   (o cabelo encosta no topo da foto, então o retrato enquadra ali; a tela ao fundo sai). As
   máscaras que montam e desfazem são geradas com `bayer()` de `scripts/pixel/lib.mjs`, em arquivo, porque
   essa biblioteca não roda no navegador. Personagens: os que já existem em `public/game`.
4. **Landing:** `src/components/landing/`, seções no servidor, `landing.css` e poucos componentes de
   cliente: `PixelGuests`, `Portrait` e a paginação. Reusar `getProjects`, `formatMonth`,
   `formatDuration` e `CopyEmail` (textos e classes por parâmetro; hoje ele fala em "pergaminho").
5. **SEO:** título e descrição voltados aos serviços, JSON-LD com os serviços, nova `og.png` da
   landing e `og-jogo.png` para o jogo (`scripts/og/render.mjs`).
6. **Apoio:** `README.md`, `docs/GAME.md`, `scripts/qa/capture.mjs` (aceitar a rota).

## Fora do escopo
Formulário de contato, blog, inglês, analytics, preços, currículo para baixar (o PDF não está no
repositório; entra depois se ele quiser) e qualquer mudança na jogabilidade.

## Verificação
- `npm run lint`, `npm run typecheck`, `npm run build`.
- e2e (`npx playwright test --trace off`): a suíte do jogo passa em `/jogo`. Nova
  `tests/e2e/landing.spec.ts`: quatro serviços e links do WhatsApp com mensagem; ordem Indra → TIM →
  SENAI; "Jogar" → `/jogo` e a volta; links antigos; paginação (com mais projetos no
  `PROJECTS_FIXTURE`) e lista inteira sem JavaScript; nenhuma aparição com movimento reduzido ou
  pausa; no máximo 2 e nenhuma sobre texto ou botão; axe sem violações sérias; sem rolagem lateral em
  360 px. O teste da foto passa a garantir que a **original** não é publicada.
- Paginação da API: teste com resposta simulada em duas páginas.
- Capturas em 1440, 768, 390 e 360 px, inclusive com aparições e com a foto no meio da troca.
- Conferir texto por texto contra as fontes listadas acima.
