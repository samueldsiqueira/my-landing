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
- **Foto:** troque `assets-src/samuel.jpg` e a máscara `assets-src/samuel-mask.png` (branco =
  pessoa) e rode `npm run photo`. O site só serve o recorte; a original fica neste repositório.

Só entram fatos confirmados. Os projetos da startup são privados: a página cita o tema de cada um.

## Duas páginas, dois layouts
`src/app/(site)` e `src/app/(jogo)` têm layouts raiz separados: CSS, fontes e script de boot não se
misturam, e ir de uma para a outra recarrega a página. O boot da landing
(`src/lib/landing-boot.ts`) manda links antigos, como `/#senai`, para o jogo e define
`data-motion` no `<html>`, com a mesma escolha salva do jogo.

## Cenas dos serviços
Cada serviço tem um diorama de 12 quadros desenhado em `scripts/pixel/scenes.mjs` e gerado por
`npm run sprites` em `public/landing/service-<id>.png`, com o mesmo `id` de `services.ts`. O último
quadro é o serviço pronto: é nele que a cena descansa e o que aparece com movimento reduzido. Um
serviço novo precisa da sua cena.

## Pixel art que aparece e some
- `Spot` reserva um lugar em uma área vazia. Um teste confere que nenhum encosta em texto, link,
  botão ou foto, em várias larguras.
- `PixelGuests` sorteia um lugar visível e um personagem de `public/game` que caiba nele. Chegar a uma
  seção chama um na hora, e outros vêm a cada poucos segundos. São no máximo dois por vez, um no
  celular.
- `Portrait` troca a foto pelo mago.
- As duas trocas passam pelas máscaras de `dither.css`, geradas por `npm run sprites`.
- Com movimento reduzido, "Pausar animações" ou sem JavaScript, nada aparece nem se mexe.

Para incluir um personagem, acrescente-o à lista `guests` em `PixelGuests.tsx`.

## Cores e letras
Dourado só no botão do WhatsApp, que acompanha a página no cabeçalho fixo e aparece na abertura,
depois da experiência e no contato. Ciano nos links e no emprego atual. Na experiência, a empresa manda
e o ano situa. Bricolage Grotesque nos títulos,
Instrument Sans no texto e a fonte pixel do jogo só no convite para jogar.
