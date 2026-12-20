# F0 — Estudo

> Iniciada em **2026-12-19**, em ritmo voluntário (antes do Mês 0 financiado). Definição da fase em [11-fases-detalhadas.md](../11-fases-detalhadas.md). Aqui fica o trabalho e o **estado real** de cada entrega.

## Estado do portão G0

**G0 NÃO passou.** Há rascunhos de tudo, mas faltam o que só pessoas fazem: a pesquisa com desenvolvedores e a revisão por pares.

| Critério do G0 | Estado | O que falta |
|---|---|---|
| Relatórios do estado da arte publicados (um por tema) | **Rascunho 1** de 6 relatórios | Leitura de fontes **primárias** (esta rodada usou resumos de busca); revisão por pares; temas sem relatório ainda (ver abaixo) |
| Modelo de ameaças v1 publicado | **Rascunho 1** (25 ameaças, 9 adversários, 8 ativos) | Revisão externa |
| Pesquisa com desenvolvedores concluída e publicada, com personas | **Instrumentos prontos; coleta não iniciada** | Consentimento revisado pelo jurídico, piloto, recrutamento, 24 entrevistas e ≥ 200 respostas, análise |
| Requisitos priorizados, cada um ligado a dor e a teste | **Rascunho 1** (63 requisitos; 25 de 25 ameaças cobertas) | Prioridades dependem da pesquisa |

## Entregas

| Documento | Estado |
|---|---|
| [01 Evidências da dor: cadeia de suprimentos e segredos](01-cadeia-de-suprimentos-e-evidencias.md) | Rascunho 1 |
| [02 Capabilities, confinamento e isolamento forte](02-capabilities-e-isolamento.md) | Rascunho 1 |
| [03 Sistemas imutáveis, transações e sistema de build](03-sistemas-imutaveis-e-build.md) | Rascunho 1 |
| [04 Proveniência e causalidade](04-proveniencia-e-causalidade.md) | Rascunho 1 |
| [05 Agentes de IA (ameaças)](05-agentes-de-ia.md) | Rascunho 1 |
| [06 PQC: linha de base](06-pqc-linha-de-base.md) | Rascunho 1 |
| [07 Modelo de ameaças v1](07-modelo-de-ameacas-v1.md) | Rascunho 1 |
| [08 Catálogo de requisitos v1](08-requisitos.md) | Rascunho 1 |
| [Pesquisa: plano](pesquisa/01-plano-da-pesquisa.md), [roteiro](pesquisa/02-roteiro-de-entrevista.md), [consentimento](pesquisa/03-consentimento.md), [questionário](pesquisa/04-questionario.md) | Prontos para piloto |

## Como ler os níveis de confiança

- **A** fonte primária lida (especificação, código, artigo original).
- **B** fonte secundária lida por resumo (imprensa técnica, blog, nota de terceiros).
- **C** conhecimento prévio, sem fonte nesta rodada.
- **D** fonte que se declara não revisada.

Nenhum relatório tem confiança **A** ainda. Esse é o próximo passo de estudo.

## Lacunas de tema

O plano da F0 prevê 8 temas; estes dois ainda **não têm relatório próprio**:

| Tema | Situação |
|---|---|
| Dores do desenvolvedor | Depende da pesquisa (instrumentos prontos) |
| Concorrentes e alternativas já existentes ("o que já resolve isso") | **A fazer.** É essencial para a afirmação de [12-funcoes-exclusivas.md](../12-funcoes-exclusivas.md) de que a integração, e não cada peça, é o que falta |

## Tarefas abertas

**Requerem pessoas (fundador, comunidade, jurídico):**
- [ ] Definir contato de privacidade e revisar o termo de consentimento com o jurídico.
- [ ] Escolher a ferramenta do questionário e traduzi-lo para inglês.
- [ ] Piloto com 3 pessoas; ajustar os instrumentos.
- [ ] Recrutar entrevistados nos 5 perfis (≥ 8 fora da comunidade do projeto).
- [ ] Convidar revisores externos do modelo de ameaças e dos relatórios (issues do GitHub).

**Que posso fazer a seguir:**
- [ ] Relatório "o que já existe": levantamento de ferramentas e sistemas que cobrem cada função D01–D18, com o que cobrem e o que não.
- [ ] Ler fontes primárias e elevar a confiança dos relatórios 01 a 06.
- [ ] Extrair técnicas dos relatórios de incidentes para o corpus da suíte ST-DEP.
- [ ] Levantar prazos do CNSA 2.0 e a situação do TPM com PQC.

## Registro de descobertas que mudam o plano

| Data | Descoberta | Mudança |
|---|---|---|
| 2026-12-19 | Snapshots de microVM contêm memória do guest e, portanto, segredos | Nova ameaça T-14 e requisito R-C0-14 |
| 2026-12-19 | Números públicos de custo do registro por eBPF são dos fabricantes e em cenário favorável | O orçamento ≤ 5 % passa a ser tratado como **hipótese** na F1 |
| 2026-12-19 | Proveniência é construída do lado do publicador e não impede conta legítima comprometida | C1 continua antes de C3; D03 (lockfile comportamental) ganha importância |
| 2026-12-19 | Sem evidência de TPM com PQC e de CNSA 2.0 nesta rodada | Tarefas explícitas na F0/F1 |
| 2026-12-19 | Escolha do LTS do kernel depende de suporte a ML-DSA em módulos (kernel ≥ 7.0) e a Landlock com rede (ABI ≥ 4) | Critério de decisão da F1 |
| 2026-12-19 | Comparativo de build sugere Yocto melhor em proveniência nativa e Buildroot em simplicidade; evidência fraca | F1 inclui Nix/Guix como terceiro candidato de ferramenta de build |
