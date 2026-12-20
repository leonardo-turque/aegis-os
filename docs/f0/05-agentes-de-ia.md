# F0 · Relatório 05 — Agentes de IA como principais (ameaças)

> Estado: **rascunho 2**, 2026-12-20, com fontes primárias ([fontes.md](fontes.md)). Níveis: **A** primária lida · **B** secundária · **C** conhecimento prévio · **D** fonte que se declara não revisada.

## Pergunta

Como agentes de código são atacados na prática, e o que o confinamento do sistema operacional resolve e não resolve?

## Achados (primários)

### Registros de CVE (MITRE), nível A

| CVE | Produto | O que o registro diz | Gravidade |
|---|---|---|---|
| CVE-2026-54316 (publicado 23/06/2026, CNA GitHub) | Claude Code, versões 0.2.54 até antes da 2.1.163 | O host `huggingface.co` estava **pré-aprovado** para a ferramenta WebFetch: **qualquer caminho** nesse domínio, inclusive repositórios controlados pelo atacante, era aprovado **sem pedir permissão**. Quem conseguisse pôr conteúdo não confiável no contexto podia fazer o agente emitir requisições cujo registro (contagem de downloads no servidor) servia de **canal oculto** para exfiltrar arquivos, variáveis de ambiente ou saída de comandos. Corrigido na 2.1.163. O registro diz que explorar de forma confiável exigia a capacidade de pôr conteúdo não confiável no contexto | CVSS v4 **6,0, médio** |
| CVE-2026-12537 (publicado 24/06/2026, CNA Google Cloud) | Gemini CLI < 0.39.1 e Action `run-gemini-cli` < 0.1.22 | Execução de código no host **antes do sandbox**, no **lançador do contêiner**, em CI sem interface, por meio de um arquivo `.gemini/.env` malicioso | CVSS v4 **10,0, crítico** |

### Artigos (arXiv), nível A (resumos lidos; texto completo não)

- **Red-teaming de agentes de código pela invocação de ferramentas** (arXiv 2509.05755, v6 de 28/06/2026): primeira avaliação sistemática de seis agentes reais (Cursor, Claude Code, Copilot, Windsurf, Cline, Trae). A abordagem de ataque por **descrição e retorno de ferramentas** teve sucesso em **19 de 25 pares agente–modelo**, com vazamento em todos os agentes que usam os modelos Claude e Grok.
- **Análise sistemática de injeção de prompt em assistentes de código** (arXiv 2601.17548, jan/2026): taxas de sucesso de ataque **acima de 85 %** contra defesas de ponta quando o ataque é **adaptativo**. (A alegação "mais de 30 CVEs" da rodada anterior **não** está no resumo; fica **não verificada**.)

### Pesquisa Stack Overflow 2025, nível A

81,4 % relatam preocupação com segurança e privacidade ao usar agentes; 30,9 % usam agentes ao menos ocasionalmente, 14,1 % diariamente. Detalhe no [relatório 01](01-cadeia-de-suprimentos-e-evidencias.md).

### Nota da CSA, nível D

A nota da Cloud Security Alliance (ago/2026) se declara **assistida por IA e não revisada**. Ela diz que uma *issue* de conta sem privilégio alcançou segredos de CI de vários agentes. Os registros de CVE confirmam **dois** problemas reais, mas **com mecanismos diferentes** do que a nota resume (no Gemini, um arquivo `.env` no workspace; no Claude Code, um domínio pré-aprovado). **O cenário "issue sem privilégio → segredo de CI" não foi confirmado** por fonte primária e não o repetimos.

## Leitura

1. **Não dá para resolver injeção de prompt só no modelo** (resultado empírico: sucesso alto mesmo contra defesas). A defesa precisa ser **de fora**: limitar o que o agente consegue fazer **mesmo comprometido**. É o argumento do C5.
2. **Lista de permissão por nome de host é autoridade ambiente.** Um único domínio pré-aprovado virou canal de exfiltração. A capability precisa ser **estreita** (caminho, método, taxa, volume) e **revogável**; "domínio confiável" não é conceito de segurança.
3. **O lançador do sandbox é parte da base de confiança.** Se ele interpreta configuração hostil **antes** de confinar, o sandbox não existe. Parsing de manifesto de projeto precisa ocorrer **dentro** de um auxiliar já confinado (T-26, R-C1-12).
4. **Canais laterais de exfiltração existem** (contagem de downloads no servidor): bloqueio de rede por padrão com cota e registro cobre mais do que lista de domínios.
5. **O vetor é o conteúdo que o agente lê** (issue, README, página, saída de ferramenta). D10 (contenção por contaminação) é pesquisa; a literatura confirma que é problema aberto.
6. **O que o SO não resolve:** o agente pode escrever código ruim ou instruir o humano a algo perigoso. A defesa é revisão humana do diff, e a fadiga de aprovação é um risco que medimos, não eliminamos.

## Requisitos derivados

Já em [08-requisitos.md](08-requisitos.md): R-C5-02, 03, 04, 05; R-C4-03; R-C1-12 (novo, manifesto confinado); R-C1-13 (novo, unicidade de clones). Suíte **ST-AGT** com os cenários desta literatura, usando **cargas inofensivas**.

## Lacunas

- Texto completo dos dois artigos e do SoK.
- Mapear o protocolo MCP e onde a política de capabilities se encaixa.
- Medir **fricção de aprovação**: quantas confirmações o desenvolvedor tolera antes de aprovar tudo.
