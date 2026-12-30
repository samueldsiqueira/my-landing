# Landing page — como funciona

A página em `/` apresenta o Samuel como profissional: serviços, experiência como prova, startup,
projetos no ar, um convite para o jogo e contato.

## Onde mexer
- **Serviços** e a mensagem que cada um abre no WhatsApp: `src/content/services.ts`.
- **Título, resumo dos empregos, startup, convite e contato:** `src/content/landing.ts`.
- **Empregos, formação, tecnologias, telefone e links:** `src/content/profile.ts` (também no jogo).
- **Projetos:** vêm da Vercel, só os que têm versão no ar. `src/content/projects.ts` muda título e
  ordem, ou esconde um projeto. Para esconder sem escrever o nome dele aqui (o repositório é
  público), use a variável `VERCEL_HIDDEN_PROJECTS` na Vercel, com os nomes separados por vírgula.
  Nada da Kenzie nem exercício de curso entra: a regra é `excludedPatterns`, no mesmo arquivo.
  Sem nenhum projeto para mostrar (token faltando ou vencido, por exemplo), a seção, o item do menu e a
  menção no serviço "Sites e sistemas web" somem juntos.
- **Foto:** troque `assets-src/samuel.jpg` e a máscara `assets-src/samuel-mask.png` (branco =
  pessoa) e rode `npm run photo`. O site só serve o recorte; a original fica neste repositório.

Só entram fatos confirmados. Os projetos da startup são privados: a página diz para que
serve cada um (`startup.projects`), sem nome interno nem detalhe de como é feito.

## Duas páginas, dois layouts
`src/app/(site)` e `src/app/(play)` têm layouts raiz separados: CSS e fontes não se
misturam, e ir de uma para a outra recarrega a página. O boot da landing
(`src/lib/landing-boot.ts`) manda links antigos, como `/#senai`, para o jogo e define
`data-motion` no `<html>`, com a mesma escolha salva do jogo.

## Cenas dos serviços
Cada serviço tem um diorama de 12 quadros desenhado em `scripts/pixel/scenes.mjs` e gerado por
`npm run sprites` em `public/landing/service-<id>.png`, com o mesmo `id` de `services.ts`. O último
quadro é o serviço pronto: é nele que a cena descansa e o que aparece com movimento reduzido. Um
serviço novo precisa da sua cena. A da startup (`field`, em `campo.png`) segue o mesmo formato.

## O fundo: uma tela de jogo
Da mais longe para a mais perto:
- **Nebulosa** em pontilhado, desenhada em `scripts/pixel/nebula.mjs` e gerada por `npm run sprites`.
  Nenhum tom passa de `#251a57`, para o texto de apoio manter contraste acima de 8:1.
- **`SkyGame`**, um canvas fixo com estrelas em três planos, tarefas repetitivas em linha (envelope,
  planilha, formulário...) e um robozinho que as resolve sozinho, como a tela de demonstração de um
  fliperama. Clicar numa tarefa manda o robozinho resolver aquela e soma no placar. Atrás de texto tudo
  se apaga, e ele só mira onde está livre.
- **`Ridge`**, montanhas em linha na abertura e no contato.

## Visitantes em linha vetorial
Entram pelas laterais, fazem uma cena ligada à seção, falam e saem. Tudo em `visitors/`:
- `art.ts` tem os desenhos e `glyphs.ts` o alfabeto de traços das falas. São desenhos próprios.
- `scenes.ts` tem as seis cenas, cada uma com a âncora que a chama: rebocador (título), satélites
  (serviços), jipe (experiência), drone (startup), coruja (projetos) e avião de papel (contato).
- `stage.ts` é o palco: entrar, mover, falar e cancelar. `freeSpot` acha o lugar vazio mais próximo para
  a fala; sem lugar, a frase quebra em linhas e, por fim, não aparece.
- `Visitors.tsx` toca uma cena por vez, a da seção no meio da tela. A mesma cena só volta depois de 45 s.

Com `?qa=1`, o console tem `__visitors.play('jipe')`, `__visitors.speed(4)` e `__sky.tasks()`.

`Portrait` troca a foto pelo mago com as máscaras de `dither.css`. Com movimento reduzido, "Pausar
animações" ou sem JavaScript, ninguém entra e o fundo fica parado.

O trecho do título que o rebocador puxa é `hero.tow`, em `src/content/landing.ts`: precisa fazer parte de
`hero.title`.

## Cores e letras
Dourado só no botão do WhatsApp, que acompanha a página no cabeçalho fixo e aparece na abertura,
depois da experiência e no contato. Ciano nos links e no emprego atual. Na experiência, a empresa manda
e o ano situa. Bricolage Grotesque nos títulos,
Instrument Sans no texto e uma fonte pixel só no convite para jogar, que mostra a
taverna do começo do jogo (`scripts/pixel/play/invite.mjs`).
