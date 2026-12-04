---
title: "Polimento visual do tour público"
labels: "tipo:feature,area:tour,modelo:sonnet"
---
## Contexto
Aplica no tour público os itens aprovados da revisão (issue 1), seguindo a regra da tela limpa. A lista final de itens vem da issue 1; abaixo, os já conhecidos.

## O que fazer
Itens aprovados em 04/12/2026; o detalhe (problema, referência e proposta) está em `docs/06`. Prioridade A primeiro.

- [ ] **U2 (A)** Páginas de erro e "não encontrado" em português, com a nossa cara e botão de tentar de novo
- [ ] **T1 (A)** Cabeçalho baixo sem foto de capa; prédio visível na primeira tela no computador
- [ ] **T2 (A)** No celular, o botão do WhatsApp não cobre o 3D
- [ ] **T3 (A)** Dentro da unidade: etiqueta com o cômodo e a área; tocar no nome do cômodo leva até ele
- [ ] **T4 (A)** CRECI sem repetição
- [ ] **T5 (B)** Unidade no celular: cabeçalho compacto e 3D mais alto
- [ ] **T6 (B)** Cômodos em faixa que desliza; instrução curta dentro do 3D que some sozinha
- [ ] **T7 (B)** Cores e texturas leves (piso, paredes, móveis); começar olhando para o espaço mais aberto
- [ ] **T9 (B)** Ordem da página: prédio, unidades, sobre e segurança, interesse; corretor uma vez só
- [ ] **T10 (C)** Nomes dos cômodos sem corte na vista de cima
- [ ] **T11 (C)** Ficha da unidade com "Fechar" em ✕ e uma ação principal
- [ ] Revisar tamanhos de toque no celular (mínimo 44 px) e conferir acessibilidade (axe)

T8 (legenda de cores do prédio) vai na #112.

## Arquivos envolvidos
`src/app/e/[slug]/*`, `src/app/e/[slug]/u/[numero]/*`, `tests/{tour,tour-unidade,jornada}.spec.ts`

## Critérios de aceite
- [ ] Todos os itens do tour aprovados na issue 1 feitos
- [ ] Nenhuma violação nova do axe
- [ ] Não adiciona botão fixo na tela sem tirar ou esconder outro (opções secundárias em menu/gaveta; ver docs/sprints/sprint-9.md, "tela limpa")

## Como testar
Abrir o tour e a unidade no celular, comparar com os prints do antes.
