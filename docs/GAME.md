# A Jornada de Samuel: como o jogo funciona

O jogo mora em `/jogo` e a mesma história, em texto, em `/jogo/texto`. Os dois dividem o layout raiz
`src/app/(play)`. A landing page está em [`LANDING.md`](LANDING.md). O porquê das escolhas está em
[`superpowers/specs/2026-12-30-jogo-de-verdade-design.md`](superpowers/specs/2026-12-30-jogo-de-verdade-design.md).

A pessoa anda com o mago por um caminho só, da esquerda para a direita. São oito lugares e seis missões, cada uma
com um verbo tirado do que o Samuel fez ali:

| Lugar | Missão | Arquivo em `src/play/missions` |
|---|---|---|
| Taverna dos Jogadores | juntar o código até o jogo ligar | `origem.ts` |
| Guilda do Suporte (Indra) | resolver chamados | `indra.ts`, `ticket.ts` |
| Torre da Universidade | manter duas chamas acesas | `faculdade.ts` |
| Torres de Transmissão (TIM) | ensinar robôs a fazer formulários | `tim.ts` |
| Santuário da Saúde (SENAI) | ligar cristais aos pares | `senai.ts` |
| Laboratório Virtual (SENAI) | voar por dentro das argolas | `educacao.ts` |
| Campo da Pedra Negra | sem missão: cada projeto da startup se mexe e mostra a legenda | `pedra-negra.ts` |
| Acampamento | grimório, mural e fogueira abrem painéis | `contato.ts` |

## Regras do jogo
- **Ninguém perde.** Encostar só empurra, chama apagada reacende, argola perdida volta. Cada missão leva de 15 a 20 s.
- **Sempre dá para sair:** "Pular fase", "Mapa" (tecla M) e "Versão em texto" ficam na tela o tempo todo.
- **Só fatos.** Falas, legendas e nomes vêm de `src/content/game.ts`, que é montado a partir de `profile.ts`,
  `journey.ts` e `landing.ts`. Nada de cliente, número, prazo ou sistema que não esteja lá. Um teste confere isso.
- **Texto para ler fica em HTML.** No canvas, só placas curtas.

## Onde fica cada coisa
- `src/play/`: o motor, sem dependência e sem React. `game.ts` junta mago, câmera, magia e missão. `world.ts` cria os
  lugares, `scenery.ts` desenha as camadas de fundo nas seis horas do dia, `trip.ts` é o portal, `hero.ts` a física,
  `fx.ts` as partículas, `sound.ts` os efeitos, `music.ts` a trilha e `art.ts`
  carrega as imagens.
- `src/play/missions/place.ts`: a base de todo lugar. Uma missão nova estende `Place` e implementa o que precisar:
  `start`, `play`, `targets`, `hit`, `near`, `act`, `draw`.
- `src/components/play/`: placar, falas, mapa, painéis e botões de toque, em HTML. `Play.tsx` liga tudo ao motor.
- O mundo é um canvas em pixels de verdade, ampliado por um número inteiro (`Game.resize`), em passo fixo de 1/120 s.
  O chão é y = 0 e para cima é negativo.
- A arte de cada lugar só é baixada quando a pessoa chega perto; a primeira tela traz os dois primeiros.

## Endereços
- `/jogo#tim` abre direto na TIM. Os apelidos antigos (`#experience`, `#tecnologias`...) continuam valendo: estão em
  `scenes` (`profile.ts`) e `anchors` (`game.ts`). `#grimorio`, `#projetos` e `#contato` já abrem o painel.
- `?modo=leitura`, em `/` e em `/jogo`, leva a `/jogo/texto`. Os redirecionamentos estão em `next.config.mjs`.
- Fases vencidas e XP ficam só na aba (`sessionStorage`). O som começa sempre desligado. A escolha de movimento
  reduzido é a mesma da landing (`stage:motion`, em `localStorage`).

## Trilha
Quatro músicas 8-bit, escritas como partitura em `src/play/music.ts` e tocadas na hora com ondas simples: não há
arquivo de áudio para baixar. `PLACE_SONG` diz qual toca em cada lugar, e a troca espera o fim do compasso. Ela só
começa quando a pessoa liga o som, fica abafada com mapa ou fala na tela e para com a aba escondida.

## Arte
Tudo é desenhado em código em `scripts/pixel/play` e gerado em `public/play`:

```bash
npm run sprites                             # toda a pixel art do site
node scripts/pixel/play/build.mjs tim       # só um lugar
```

- `regions/<id>.mjs` desenha o lugar **e** define pisos, praça e marcos, que vão para `src/play/art.json`. Desenho e
  colisão saem do mesmo lugar e nunca se separam.
- `kit.mjs` tem as peças comuns (telhado, tijolo, placa, piso), `nature.mjs` o céu e as plantas, `hero.mjs` o mago
  (80×64 px, 55 quadros), `cast.mjs` os outros personagens e `font.mjs` as letras das placas.
- `invite.mjs` monta a taverna que aparece no convite da landing.

## Movimento reduzido
Vale a preferência do sistema ou "Pausar animações" da landing. Saem tremor, câmera lenta, redemoinho e vida
ambiente; jogar continua igual.

## Testar
```bash
npm run build && npx next start -p 3000
BASE_URL=http://localhost:3000 npx playwright test play text
node scripts/og/render.mjs http://localhost:3000 og-jogo.png
```

Com `?qa=1`, `window.__play` expõe o jogo e a entrada. `tests/e2e/play-bot.js` é um robô que vence as seis missões só
andando, pulando e lançando magia.
