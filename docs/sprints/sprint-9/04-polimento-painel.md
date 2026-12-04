---
title: "Polimento visual do painel"
labels: "tipo:feature,area:painel,modelo:sonnet"
---
## Contexto
Aplica no painel do corretor os itens aprovados da revisão (issue 1). O corretor usa o painel no dia a dia: precisa ser rápido de entender e sem excesso de opções na tela.

## O que fazer
Itens aprovados em 04/12/2026; o detalhe (problema, referência e proposta) está em `docs/06`. Prioridade A primeiro.

- [ ] **P1 (A)** Ver tour, Copiar link e Enviar no WhatsApp no empreendimento publicado e no cartão do início
- [ ] **P2 (A)** Edição em abas: Publicar, Dados, Plantas, Unidades
- [ ] **P3 (A)** Unidades no celular: um cartão por unidade; barra de lote só com algo selecionado
- [ ] **P4 (B)** Início do painel: contato novo em destaque, resumo menor, cartões compactos
- [ ] **P5 (B)** Detalhe do lead: WhatsApp no topo; termômetro uma vez só, com o motivo
- [ ] **P6 (B)** Editor no celular: ajuda conforme o aparelho; ferramentas em uma linha
- [ ] **P7 (C)** Lista de leads: um botão "Filtrar" que abre as opções
- [ ] **P8 (C)** Editor no computador: contorno de foco em volta da grade inteira
- [ ] Conferir acessibilidade (axe) e uso no celular

## Arquivos envolvidos
`src/app/(painel)/painel/**`, `tests/{fluxo-painel,painel-leads,painel-resumo}.spec.ts`

## Critérios de aceite
- [ ] Todos os itens do painel aprovados na issue 1 feitos
- [ ] Nenhuma violação nova do axe
- [ ] Não adiciona botão fixo na tela sem tirar ou esconder outro (opções secundárias em menu/gaveta; ver docs/sprints/sprint-9.md, "tela limpa")

## Como testar
Fazer o fluxo completo do painel no celular (criar prédio, tipologia, unidades, publicar) e comparar com o antes.
