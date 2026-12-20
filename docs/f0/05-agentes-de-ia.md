# F0 · Relatório 05 — Agentes de IA como principais (ameaças)

> Estado: **rascunho 1**, 2026-12-19. Confiança: **B** = fonte secundária lida por resumo; **C** = conhecimento prévio sem fonte nesta rodada; **D** = fonte marcada como não revisada.

## Pergunta

Como agentes de código são atacados na prática, e o que o confinamento do sistema operacional resolve e não resolve?

## Achados

| Achado | Fonte | Confiança |
|---|---|---|
| Um modelo não distingue de forma confiável instruções do desenvolvedor de dados hostis no mesmo fluxo de texto. É a **causa raiz** da injeção de prompt indireta | [CSA, nota de pesquisa sobre agentes de código em CI](https://labs.cloudsecurityalliance.org/wp-content/uploads/2026/08/CSA_research_note_ai_coding_agent_ci_prompt_injection_20260807-csa-styled.pdf) | **D**: a nota se declara assistida por IA e não revisada pela CSA |
| Relatos de 2026 apontam que uma issue aberta por conta sem privilégios no repositório pôde levar a segredos do runner de CI de agentes de código de vários fornecedores, incluindo exfiltração caractere por caractere por meio de acesso previamente aprovado | idem | **D** (CVEs citados não conferidos; **não os repetimos aqui**) |
| Uma revisão sistemática de 2026 fala em mais de 30 CVEs em assistentes de código, com execução arbitrária de código, roubo de credenciais e comprometimento total | [arXiv 2601.17548](https://arxiv.org/html/2601.17548v1) | B |
| Ataque por **descrição e retorno de ferramentas** (ToolLeak) teve sucesso em 19 de 25 pares agente–modelo | [arXiv 2509.05755](https://arxiv.org/html/2509.05755v5) | B |
| Preocupações dos desenvolvedores: 81 % relatam preocupação de segurança e privacidade com agentes | relatório 01 | B |

## Leitura

1. **Não dá para resolver injeção de prompt só no modelo.** Portanto a defesa precisa ser **de fora**: limitar o que o agente consegue fazer **mesmo comprometido**. Isso é exatamente o argumento do C5: capabilities, orçamento, fork, registro, diff.
2. **Vetor típico: conteúdo que o agente lê** (issue, README, página, saída de ferramenta). A contenção por contaminação (D10) ataca isso; é **pesquisa**, e a literatura confirma que é um problema aberto.
3. **Poder pré-aprovado é o que vaza.** Na descrição de um dos relatos, o agente já tinha acesso a um serviço externo "aprovado"; o atacante só precisou convencê-lo a usá-lo. Isso valida a regra: **o broker de segredos** (D04) entrega a **capacidade de usar**, com escopo, taxa e registro, nunca a chave, e **concessão permanente é um defeito de projeto**.
4. **O que o sistema operacional não resolve:** o agente pode escrever código ruim, ou instruir o desenvolvedor a fazer algo perigoso. A defesa é revisão humana do diff (e ferramentas que a facilitem).

## Requisitos derivados

- Agente nunca recebe credencial; só capability de uso (R-C5-02).
- Concessões de alto impacto exigem confirmação humana (R-C5-04).
- Orçamento com limite rígido de tempo, comandos e rede (R-C5-03).
- Registro integral e não adulterável por quem é registrado (R-C4-03).
- Suíte "agente hostil" (ST-AGT) com os cenários desta literatura, usando **cargas inofensivas**.

## Lacunas

- Ler os artigos primários; não repetir CVEs sem conferir na base oficial.
- Mapear protocolos de ferramentas (MCP) e onde a política de capabilities se encaixa.
- Medir "fricção de aprovação": quantas confirmações o desenvolvedor tolera antes de aprovar tudo.
