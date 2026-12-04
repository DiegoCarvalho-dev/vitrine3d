# 06 – Referências do mercado e revisão visual (issue #111)

> Pesquisa e revisão feitas em dezembro/2026. **Status: lista aprovada pelo usuário em 04/12/2026** (urgentes, tour, painel e efeitos nas outras issues). Os itens estão nas issues #113 (tour) e #114 (painel). As ideias fora do escopo continuam sem decisão e **não** entram.

## Resumo em 30 segundos

1. **O maior problema não é falta de recurso, é a tela:** no computador o prédio nem aparece na primeira tela do tour; no celular o botão do WhatsApp cobre o 3D.
2. **Quem anda dentro do apartamento se perde:** não há indicação de em qual cômodo a pessoa está.
3. **O corretor não tem o botão principal do nosso produto:** "mande um link", mas o painel não tem "copiar link" nem "enviar no WhatsApp".
4. **Há erros visíveis:** CRECI repetido, página inicial ainda "Em construção", páginas de erro em inglês.
5. **Operação:** o site publicado estava fora do ar no dia da revisão (banco do plano gratuito pausado). Ver [Urgente](#urgente-antes-do-polimento).

---

## Referências

| Referência | O que tem | O que elogiam | O que reclamam | O que aproveitamos |
|---|---|---|---|---|
| **Matterport** (tour por escaneamento) | Vista "casa de bonecas" com nomes dos cômodos; barra única de ferramentas embaixo, o resto em menu com texto ([atualização de 2026](https://matterport.com/blog/refreshing-the-way-to-explore-your-digital-twins), [dollhouse](https://matterport.com/it/blog/dollhouse-view-just-got-upgrade)) | Boa ferramenta de venda; a vista de cima impressiona ([G2](https://www.g2.com/products/matterport/reviews)) | Custo de hospedagem, cobrança e suporte ([resumo de avaliações](https://teliportme.com/matterport-reviews), página de um concorrente) | Poucas ferramentas visíveis, cada botão com texto; nomes dos cômodos como orientação |
| **Planpoint** (seletor de unidades) | Escolher andar e unidade, filtros por preço e disponibilidade, painel de visitas ([ficha](https://sourceforge.net/software/product/Planpoint-Viewer/)) | Quase não há avaliação independente | Idem | Já temos o essencial; o diferencial é simplicidade e preço |
| **CuEngine** (venda 3D para corretores) | Escolher a unidade corta o prédio no andar; joystick para andar ([única fonte: loja da Microsoft](https://apps.microsoft.com/detail/9p3z7v2m8vs9)) | — | — | O usuário **não gostou** do corte automático; já trocamos por destaque (#110) |
| **Maverick Frame / Render Vision** | Cada unidade com link próprio; filtros e ficha ligada à tabela ([Maverick](https://maverickframe.com/services/interactive-apartment-selector/), [Render Vision](https://render-vision.com/services/3d-apartment-viewer-services/)) | — (material do fornecedor) | — | Já temos link por unidade; falta **facilitar o envio** |
| **Kuula** (tour 360°) | Editor simples, incorporar em sites | Facilidade e preço ([Capterra](https://www.capterra.com/p/179213/Kuula/reviews/)) | Envio lento, carregamento em internet fraca, pouca personalização | Simplicidade é o elogio que queremos receber |
| **magicplan** (planta no celular) | Desenho e medição no celular | Rapidez para medir ([Capterra](https://www.capterra.com/p/210335/magicplan/reviews/)) | Plano pago confuso, travamentos e perda de projetos | Nosso editor precisa nunca perder trabalho (já avisa antes de sair) e ser claro no toque |
| **Floorplanner** (planta no navegador) | Arrastar cômodos, 2D e 3D | "Montei uma planta em minutos" ([Capterra](https://www.capterra.com/p/164017/FloorPlanner/reviews)) | Poucas avaliações | Primeira planta em poucos minutos como meta do editor |
| **Apto** (lançamentos e leads) | Leads para corretores, cadastro gratuito ([site](https://apto.vc/marketing-imobiliario/corretor-imobiliario)) | — | Há reclamação pública contestando a qualidade de leads pagos ([Reclame Aqui](https://www.reclameaqui.com.br/empresa/apto-provedores-e-serv-de-internet/lista-reclamacoes/), relatos individuais) | Nosso lead vem com **o que a pessoa viu**: é transparência, e é o argumento |

### Estudo de usuários que mais pesa nesta revisão

[NN/g – *Virtual Tours: High Interaction Cost, Moderate Usefulness*](https://www.nngroup.com/articles/virtual-tours/) (16 pessoas, 2020, tours mais antigos que os de hoje):

- O tour é **complemento**: as pessoas olham primeiro as fotos e as informações.
- O "uau" passa rápido: muitos fecham em segundos. Um **passeio guiado** segurou mais a atenção.
- **Girar e andar cansa** no celular; controlar pela inclinação do aparelho foi rejeitado.
- As pessoas **se perdem**: não sabem em que cômodo estão nem o que há ao lado.
- Querem **as medidas dos cômodos visíveis**, sem precisar medir.

### Boas práticas que já seguimos

Filtros em gaveta no celular com o botão "Ver N unidades" (recomendação da [Baymard](https://baymard.com/blog/ecommerce-filter-ui) para listas), área por cômodo na vista de cima, selo "imagem ilustrativa", link por unidade, dados de segurança da compra.

## Dores (corretor e comprador)

A base continua sendo o [`docs/05`](05-pesquisa-de-mercado.md). Esta revisão liga cada dor a uma tela:

| Dor | Onde o produto falha hoje |
|---|---|
| O corretor faz tudo sozinho e precisa mandar o imóvel rápido (D2) | Não há "copiar link", "ver o tour" nem "enviar no WhatsApp" no painel |
| Lead esfria se a resposta demora (D4) | No detalhe do lead o botão "Responder no WhatsApp" fica abaixo da situação; no início do painel o lead novo é só um número no menu |
| Comprador não imagina o tamanho (O1) | Dentro do apartamento não aparece o cômodo nem a área |
| Comprador desconfia do anúncio (O2, O6) | "Segurança da compra" fica no fim da página, depois do formulário |
| Comprador quer mostrar para a família (O5) | Compartilhar depende do menu do navegador |

---

## Revisão tela por tela

Prints de dezembro/2026 (dados de demonstração e de teste).

**Tour no celular** · ![Tour no celular](img/06/celular-tour.webp)

**Unidade no celular** · ![Unidade no celular](img/06/celular-unidade.webp)

**Páginas inteiras no celular** · ![Páginas inteiras](img/06/celular-paginas.webp)

**Tour no computador** · ![Tour no computador](img/06/computador-tour.webp)

**Painel no celular** · ![Painel no celular](img/06/celular-painel.webp)

**Edição do empreendimento no celular** · ![Edição](img/06/celular-empreendimento.webp)

**Editor, lead e perfil no celular** · ![Editor, lead e perfil](img/06/celular-editor-leads.webp)

**Painel no computador** · ![Painel no computador](img/06/computador-painel.webp) (o "404" no print de unidades é só um endereço que não existe, mas mostra a página de erro em inglês)

---

## Urgente (antes do polimento)

| ID | Problema | Proposta |
|---|---|---|
| **U1** ✅ banco reativado em 04/12 | **Site publicado fora do ar:** o projeto Supabase gratuito foi **pausado** por falta de uso; o tour respondia erro 500 | Reativar no painel do Supabase. Para não repetir antes do piloto: uma tarefa agendada (GitHub Actions) que abre o tour a cada poucos dias, ou o plano pago quando houver corretor usando |
| **U2** | Erros aparecem em **inglês e sem a nossa cara** ("This page couldn't load", "404 This page could not be found"): ![Erro na produção](img/06/producao-erro.webp) | Páginas próprias de erro e "não encontrado", em português, com botão para tentar de novo ou falar com o corretor |

## Tour público (vai para a #113)

Prioridade: **A** = fazer primeiro · **B** = fazer na sprint · **C** = se sobrar tempo.

| ID | P | Tela | Problema | Referência | Proposta |
|---|---|---|---|---|---|
| T1 | A | Tour, topo | Sem foto de capa aparece um bloco azul enorme; no computador o prédio fica fora da primeira tela | Matterport: o conteúdo ocupa a tela | Cabeçalho baixo quando não há capa; limitar a altura da capa; no computador, prédio visível sem rolar |
| T2 | A | Tour e unidade, celular | O botão "Falar no WhatsApp" **cobre o 3D** e as etiquetas | Matterport: ferramentas fora do caminho | No celular, botão redondo só com o ícone (com nome para leitor de tela), ou barra baixa que não cobre o 3D |
| T3 | A | Unidade por dentro | Não se sabe em que cômodo está | NN/g (as pessoas se perdem; querem medidas) | Etiqueta "Sala · 20 m²" que muda ao andar; tocar num nome de cômodo **leva até ele** |
| T4 | A | Todas | **CRECI repetido** ("CRECI CRECI-SP…"), porque o exemplo no perfil já traz "CRECI-SP" | — (erro) | Mostrar o CRECI como digitado e só acrescentar "CRECI" quando faltar |
| T5 | B | Unidade, celular | Título, preço e botões ocupam quase metade da primeira tela; o 3D começa baixo | Regra da tela limpa | Cabeçalho compacto (nome e preço na mesma linha) e 3D mais alto |
| T6 | B | Unidade | Abaixo do 3D: um parágrafo de instruções e 10 botões de cômodos | Matterport: sem tutorial, botões claros | Cômodos em faixa que desliza para o lado; instrução curta dentro do 3D que some sozinha |
| T7 | B | Unidade por dentro | Primeira impressão: paredes cinzas e móveis em bloco | NN/g (o "uau" passa rápido) · pedido do usuário | Cores e texturas leves (piso, paredes, madeira, tecido); começar olhando para o espaço mais aberto |
| T8 | B | Prédio, celular | As cores (verde, amarelo, cinza) não têm legenda perto do 3D | Seletores de unidades | Legenda pequena sobre o 3D; tocar em "disponíveis" filtra |
| T9 | B | Tour, ordem | "Segurança da compra" e "Sobre" ficam depois do formulário; o corretor aparece duas vezes | docs/05 (O2, O6) | Ordem: prédio → unidades → sobre e segurança → interesse; o cartão do corretor entra no formulário |
| T10 | C | Vista de cima | Nomes cortados ("Sala de estar e jan…") | Matterport (nomes dos cômodos) | Nome em duas linhas ou abreviado com sentido |
| T11 | C | Ficha da unidade | Quatro ações juntas (Ver por dentro, Tenho interesse, Fechar, WhatsApp) | Regra da tela limpa | "Fechar" vira um ✕ no canto; "Ver por dentro" é a única ação forte |

## Painel do corretor (vai para a #114)

| ID | P | Tela | Problema | Referência | Proposta |
|---|---|---|---|---|---|
| P1 | A | Empreendimento e início | **Não há "copiar link", "ver o tour" nem "enviar no WhatsApp"** | docs/05 (D2); Maverick (link por unidade) | Barra no topo do empreendimento publicado: Ver tour · Copiar link · Enviar no WhatsApp (também no cartão do início) |
| P2 | A | Edição do empreendimento | Uma página só, muito longa (cerca de cinco telas no celular) | Regra da tela limpa | Abas: **Publicar** (link e capa) · **Dados** · **Plantas** · **Unidades** |
| P3 | A | Unidades, celular | A edição em lote ocupa a tela e a tabela fica cortada (preço e situação somem) | — | No celular, um cartão por unidade; a barra de lote só aparece quando algo está selecionado |
| P4 | B | Início do painel | Resumo grande no topo; lead novo é só um número no menu; cartão sem capa é um bloco cinza | docs/05 (D1, D4) | "1 contato novo" em destaque com botão de WhatsApp; resumo menor; cartões compactos |
| P5 | B | Detalhe do lead | "Responder no WhatsApp" fica abaixo da situação; "Morno" aparece duas vezes | docs/05 (D4) | Botão no topo; termômetro uma vez só, com o motivo |
| P6 | B | Editor da planta, celular | O texto de ajuda fala de teclado e Shift; as ferramentas ocupam duas linhas | magicplan (toque claro) | Texto conforme o aparelho; ferramentas em uma linha |
| P7 | C | Lista de leads | Três caixas de filtro e um botão ocupam meia tela | Baymard (filtros no celular) | Um botão "Filtrar" que abre as opções |
| P8 | C | Editor, computador | O contorno de foco aparece como duas linhas verticais soltas | — | Contorno desenhado em volta da grade inteira |

## Outras issues da Sprint 9 afetadas

- **#112 (prédio mais bonito):** incluir a legenda de cores (T8) e garantir que o prédio apareça na primeira tela (T1).
- **#116 (demo e boas-vindas):** a **página inicial** ainda diz "Em construção. A primeira demonstração sai em breve" e o botão "Ver em 3D" só mostra um aviso. Ligar à demo. A demo precisa de **foto de capa**.

## Ideias sem decisão (fora do escopo aprovado)

Não entram sem o seu "sim":

| Ideia | Por quê | Tamanho |
|---|---|---|
| **Passeio guiado:** um botão em que a câmera percorre os cômodos sozinha, mostrando nome e área | NN/g: passeio guiado segura a atenção; ajuda quem não quer controlar. Reaproveita o "tocar para andar" | Médio |
| **Galeria de fotos** por empreendimento ou tipologia | NN/g: as pessoas olham fotos antes do tour. Hoje só há a capa | Médio (banco + painel + tour) |
| Favoritar e comparar unidades | docs/05 (O5) | Médio · já é Fase 2 |
| Vídeo para redes sociais a partir das fotos | Ideia sua, guardada para depois do MVP | Grande |

## Ordem sugerida

1. **U1 e U2** (site no ar e erros em português).
2. **T1 a T4 e P1** (o que mais pesa na primeira impressão e no dia a dia).
3. P2, P3 e o restante das prioridades B.
4. Prioridade C, se sobrar tempo.

## Limitações

- Várias páginas de referência são material do próprio fornecedor; Planpoint, CuEngine e afins quase não têm avaliação independente.
- Não foi encontrada pesquisa sobre reclamações de tour virtual no Brasil. O estudo da NN/g é de 2020 e internacional.
- Os prints vêm de um navegador automatizado; detalhes de aparência dos campos de seleção podem diferir no aparelho real e **não** entraram na lista.
- A validação de verdade continua sendo o corretor do piloto (roteiro de entrevista no `docs/05`).
