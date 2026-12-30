# O jogo vira jogo

## Por quê
O Samuel achou que o jogo em `/jogo` precisava melhorar muito, nas animações e no estilo. A revisão confirmou:

- **Não há o que jogar.** São dez telas de "Avançar" com um painel de texto cobrindo metade do mundo.
- **O mago quase não se mexe.** Oito quadros ao todo; andar tem quatro e o corpo não acompanha.
- **A tela apaga** entre uma etapa e outra (3,4 s de troca, com um trecho preto no meio).
- **A fonte engana.** Em Pixelify Sans o 5 parece S e o 1 parece 7: o telefone é lido errado.
- **Pixels grandes demais** (180 px de altura no mundo), céu em faixas duras e cenário parado.

## Caminhos
1. **Jogo de verdade, em pixel** (escolhido): mundo contínuo, o visitante controla o mago, cada emprego é uma
   missão curta que dá para pular. É o que mais resolve e o que mais custa.
2. Fliperama em linha, com a cara do fundo da landing: perderia o mago e os cenários.
3. Só polir o atual: continuaria sem nada para jogar.

Combinado com o Samuel: **uma fase primeiro**, para ele jogar e aprovar. Ele aprovou a da Indra e pediu as outras.

## A fase de prova: Indra
Mundo de uns 1.800 px sem corte: vila ao amanhecer → ponte → praça da guilda (Indra, dia) → estrada dourada até
a universidade. O céu, as montanhas e as nuvens mudam de cor conforme a pessoa anda.

- **Controles:** setas ou A/D andam, espaço pula, X lança magia. No toque, quatro botões grandes.
- **Missão:** 10 chamados saem de quatro balcões (Brasil, América Latina, EUA e Europa). A magia procura o
  alvo sozinha; pular em cima também resolve. De 15 a 20 segundos. Não existe derrota: encostar só empurra.
- **Fim:** uma linha, "Indra: suporte de dez/2014 a jul/2022", com "Ver mais" e "Continuar".
- **Sempre dá para pular** a fase ou ir para a versão em texto.

## Regras
- Só fatos de `src/content`. Nenhum número, cliente ou prazo novo.
- Sem dependência nova. Arte gerada em código (`npm run sprites`), saída em `public/play`.
- Texto que precisa ser lido fica no HTML, em fonte legível; no canvas, só placas curtas.
- Movimento reduzido: sem tremor de tela, sem câmera lenta, menos partículas.

## O jogo inteiro
Decisões do Samuel depois da prova: dificuldade igual à da Indra, e a Pedra Negra como parada sem missão, só com o
nome e os projetos que estão na landing. Depois ele detalhou os projetos: irrigação com bomba automática, colmeias,
pragas, composteira, o site da composteira comunitária e o ESP32 com sensores.

| Lugar e hora | O que a pessoa faz | De onde vem |
|---|---|---|
| Taverna dos Jogadores, noite | junta 6 pedaços de código até o jogo ligar | achou o código do MMO num fórum e fez rodar |
| Guilda do Suporte, dia | resolve 10 chamados | Indra |
| Torre da Universidade, tarde | mantém duas chamas acesas de fev/2022 a jul/2024 | conciliou o curso com o suporte e o estágio |
| Torres de Transmissão, noite | faz 3 formulários à mão e o robô aprende | TIM |
| Santuário da Saúde, manhã | liga cada cristal ao par, até o coração bater | SENAI, integração na saúde |
| Laboratório Virtual, dia | voa por 8 argolas num simulador | SENAI, 2026, educação |
| Campo da Pedra Negra, fim de tarde | só passa; cada projeto se mexe e mostra a legenda | a startup: ESP32 e sensores |
| Acampamento, pôr do sol | abre grimório, mural ou fogueira | tecnologias, projetos e contato |

- **Mapa** com as oito paradas. Saltar é sempre por portal: o mago conjura, entra e sai no destino.
- **Placar só com XP.** Nível e atributos do jogo antigo saíram: pediam leitura e não mudavam nada.
- **Versão em texto** em `/jogo/texto`, pronta no servidor.
- O jogo antigo saiu do repositório; continua no histórico do git.

## O que seria um fracasso
Seis missões iguais com cenário trocado. Demorar para entender o que fazer; ser difícil no celular; prender um recrutador com pressa.
