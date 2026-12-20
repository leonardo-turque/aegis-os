# F0 — Estudo

> Iniciada em **2026-12-19**, em ritmo voluntário (antes do Mês 0 financiado). Definição da fase em [11-fases-detalhadas.md](../11-fases-detalhadas.md). Aqui fica o trabalho e o **estado real** de cada entrega.

## Estado do portão G0

**G0 NÃO passou.** Há rascunhos de tudo, mas faltam o que só pessoas fazem: a pesquisa com desenvolvedores e a revisão por pares.

| Critério do G0 | Estado | O que falta |
|---|---|---|
| Relatórios do estado da arte publicados (um por tema) | **Rascunho 2** de 6 relatórios (mais o 09, o 10 e o 11, rascunho 1), refeitos com **fontes primárias** (96 lidas; 3 sem leitura: UEFI atrás de verificação anti-robô, rascunho do FIPS 206 que não existe e a especificação do CHERI, baixada e não lida, ver [fontes.md](fontes.md)) | Revisão por pares; temas sem relatório (ver abaixo); alguém baixar o whitepaper do UEFI |
| Modelo de ameaças v1 publicado | **Rascunho 1** (28 ameaças, 10 adversários, 8 ativos) | Revisão externa (**pacote pronto, convite não publicado, 0 revisores**) |
| Pesquisa com desenvolvedores concluída e publicada, com personas | **Instrumentos prontos; coleta não iniciada** | Consentimento revisado pelo jurídico, piloto, recrutamento, 24 entrevistas e ≥ 200 respostas, análise |
| Requisitos priorizados, cada um ligado a dor e a teste | **Rascunho 1** (85 requisitos; 28 de 28 ameaças cobertas) | Prioridades dependem da pesquisa |

## Entregas

| Documento | Estado |
|---|---|
| [01 Evidências da dor: cadeia de suprimentos e segredos](01-cadeia-de-suprimentos-e-evidencias.md) | Rascunho 2 (fontes primárias) |
| [02 Capabilities, confinamento e isolamento forte](02-capabilities-e-isolamento.md) | Rascunho 2 (fontes primárias) |
| [03 Sistemas imutáveis, transações e sistema de build](03-sistemas-imutaveis-e-build.md) | Rascunho 2 (fontes primárias) |
| [04 Proveniência e causalidade](04-proveniencia-e-causalidade.md) | Rascunho 2 (fontes primárias) |
| [05 Agentes de IA (ameaças)](05-agentes-de-ia.md) | Rascunho 2 (fontes primárias) |
| [06 PQC: linha de base](06-pqc-linha-de-base.md) | Rascunho 2 (fontes primárias) |
| [07 Modelo de ameaças v1](07-modelo-de-ameacas-v1.md) | Rascunho 1 |
| [08 Catálogo de requisitos v1](08-requisitos.md) | Rascunho 1 |
| [Índice de fontes primárias](fontes.md) | Novo |
| [Experimentos da F0](experimentos.md) | Novo (E1: ssh-keygen PQ) |
| [09 Sistemas de referência](09-sistemas-de-referencia.md) | Rascunho 1 |
| [10 Mais sistemas de referência](10-mais-sistemas-de-referencia.md) | Rascunho 1 (novo; propostas P-8 a P-15 aprovadas) |
| [11 Flatcar e Cloud Hypervisor](11-flatcar-e-cloud-hypervisor.md) | Rascunho 1 (novo; propostas P-16 a P-22 aprovadas) |
| [Guia de revisão externa](revisao-externa.md), [registro de revisões](revisoes.md), [convite (rascunho, não publicado)](convite-revisores.md) | Novos; **0 revisões recebidas** |
| [Pesquisa: plano](pesquisa/01-plano-da-pesquisa.md), [roteiro](pesquisa/02-roteiro-de-entrevista.md), [consentimento](pesquisa/03-consentimento.md), [questionário](pesquisa/04-questionario.md) | Prontos para piloto |

## Como ler os níveis de confiança

- **A** fonte primária lida (especificação, código, artigo original).
- **B** fonte secundária lida por resumo (imprensa técnica, blog, nota de terceiros).
- **C** conhecimento prévio, sem fonte nesta rodada.
- **D** fonte que se declara não revisada.

- **X** tentamos a fonte primária e não conseguimos ler (bloqueio, página dinâmica). **Não** contornamos bloqueios.

A partir do rascunho 2, os relatórios 01, 02, 04, 05 e 06 têm achados de nível **A**. Os sistemas de referência (Capsicum, Fuchsia, seL4, Qubes, gVisor, Nix, sistemas imutáveis) continuam em **C**.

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
- [x] Preparado o pacote de revisão externa: guia com 6 pacotes e perguntas, modelo de issue, registro e convite.
- [ ] **Publicar o convite** (texto e canais a aprovar pelo responsável) e **fixar uma issue** de entrada.
- [ ] Receber, responder em até 14 dias e registrar as revisões; **decidir o critério do G0** proposto no guia.

**Que posso fazer a seguir:**
- [ ] Relatório "o que já existe": levantamento de ferramentas e sistemas que cobrem cada função D01–D18, com o que cobrem e o que não.
- [x] Extrair técnicas dos relatórios de incidentes para o corpus da suíte ST-DEP (feito no relatório 01, falta implementar os testes na F3).
- [x] Abrir por navegador os documentos bloqueados: TCG v1.85 e guia, NSA CNSA 2.0 (prazos) e comunicado lidos; **UEFI whitepaper segue bloqueado** (verificação anti-robô), precisa de uma pessoa.
- [x] Datas da FAQ do CNSA 2.0 conferidas; lido o aviso CSA de dez/2026. **O aviso CSA original com a tabela por tipo de produto não está no hub atual** (não lido).
- [x] Lido o guia "Post-quantum questions to ask your vendors" (ASD/CISA/NSA, nov/2026).
- [x] CBOM/declaração de prontidão PQC e saída do híbrido viraram **R-X-07** e **R-C0-19**.
- [x] `ssh-keygen` do OpenSSH 10.6 assina com `ssh-mldsa44-ed25519`: **sim**, 14/14 verificações ([experimentos](experimentos.md)).
- [x] Sistemas de referência (Capsicum, Fuchsia, seL4, Qubes, gVisor, Nix, SOs imutáveis) lidos em fonte primária: [relatório 09](09-sistemas-de-referencia.md).
- [x] Mais sistemas de referência (Bottlerocket, Talos, Kata, Guix, Genode, CHERI, boot verificado do Android e do ChromeOS): [relatório 10](10-mais-sistemas-de-referencia.md). Flatcar e Cloud Hypervisor foram lidos no [relatório 11](11-flatcar-e-cloud-hypervisor.md).
- [x] **Propostas P-16 a P-22** do relatório 11 aprovadas (80 → 85 requisitos).
- [x] **Propostas P-8 a P-15** do relatório 10 aprovadas (74 → 80 requisitos).

## Registro de descobertas que mudam o plano

| Data | Descoberta | Mudança |
|---|---|---|
| 2026-12-19 | Snapshots de microVM contêm memória do guest e, portanto, segredos | Nova ameaça T-14 e requisito R-C0-14 |
| 2026-12-19 | Números públicos de custo do registro por eBPF são dos fabricantes e em cenário favorável | O orçamento ≤ 5 % passa a ser tratado como **hipótese** na F1 |
| 2026-12-19 | Proveniência é construída do lado do publicador e não impede conta legítima comprometida | C1 continua antes de C3; D03 (lockfile comportamental) ganha importância |
| 2026-12-19 | Sem evidência de TPM com PQC e de CNSA 2.0 nesta rodada | Tarefas explícitas na F0/F1 (**resolvidas em parte em 2026-12-20**, ver abaixo) |
| 2026-12-19 | Escolha do LTS do kernel depende de suporte a ML-DSA em módulos (kernel ≥ 7.0) e a Landlock com rede (ABI ≥ 4) | Critério de decisão da F1 |
| 2026-12-19 | Comparativo de build sugere Yocto melhor em proveniência nativa e Buildroot em simplicidade; evidência fraca | F1 inclui Nix/Guix como terceiro candidato de ferramenta de build |
| 2026-12-20 | **Fontes primárias lidas.** Unit 42: pacotes trojanizados saíram **com proveniência SLSA válida** (jun/2026) | C1 antes de C3 é evidência, não só princípio; D11 foca build local |
| 2026-12-20 | Workstation: o editor/agente carregando dependências automaticamente disparou o ataque | R-C1-02 (egress) e D02 valem também para ações automáticas de editor e agente; corpus ST-DEP item 8 |
| 2026-12-20 | CVE-2026-12537 (Gemini CLI): RCE **antes do sandbox**, no lançador, via `.env` do projeto | Nova ameaça **T-26** e requisito **R-C1-12** (manifesto lido por auxiliar confinado) |
| 2026-12-20 | CVE-2026-54316 (Claude Code): domínio pré-aprovado serviu de canal de exfiltração | Allowlist por host não é capability; capabilities estreitas com cota (relatório 05) |
| 2026-12-20 | Firecracker: snapshot só tem CRC-64; clones do mesmo snapshot repetem entropia e tokens | T-14 ampliada, nova **T-27**, **R-C1-13**; D16 precisa de reseed |
| 2026-12-20 | OpenSSH 10.6 traz assinatura híbrida PQ `ssh-mldsa44-ed25519` (ML-DSA-44) e ML-KEM+X25519 desde a 9.9 | D13 pode **integrar** em vez de inventar formato; parâmetro 44 vs 65 vira decisão do ADR de criptografia |
| 2026-12-20 | NIST: FIPS 206 **ainda em desenvolvimento** (14/12/2026); HQC selecionado 11/03/2025, final em 2027 | Não planejar com FN-DSA como padrão publicado |
| 2026-12-20 | Kernel atual documenta ML-DSA-44/65/87 em assinatura de módulos; TCG v1.85 (mar/2026) define ML-KEM e ML-DSA no TPM (comunicado não lido) | Critério de LTS: kernel com ML-DSA; investigar TPM com v1.85 |
| 2026-12-20 | Números rumo corrigidos: SO survey (14,1 % diário / 30,9 % ao menos eventual; 81,4 % preocupados com segurança); Tetragon 1,68 %/2,46 % só para **rastreio de exec** | Orçamento ≤ 5 % continua hipótese; relatório 01 e 04 corrigidos |
| 2026-12-20 | Não confirmados e **removidos** dos relatórios: "≈ 95 % reprodutível no Debian", "mais de 30 CVEs" do SoK, cenário de *issue* sem privilégio da nota da CSA | Evita repetir número sem fonte |
| 2026-12-20 | **TCG lida na fonte:** TPM 2.0 v1.85 (mar/2026) tem ML-KEM e ML-DSA; "TPM pronto para PQC" = PTP 1.07; certificação ainda por vir; sem evidência de TPM de mercado | Instalador detecta o TPM; chave de atestado ML-DSA só se existir; sem exigir PQC no TPM em 2027 |
| 2026-12-20 | **NSA CNSA 2.0 lida:** novas aquisições NSS exigem em 1º/jan/2027; retirada do que não suporta em 31/dez/2030; obrigatório em 31/dez/2031 (datas lidas por imagem) | Relógio externo para o roteiro PQC; F6/F7 (2028) não podem chegar sem PQC |
| 2026-12-20 | **NSA não exige híbrido**; diz que híbrido pode ser até mais fraco que os componentes; conjunto CNSA 2.0 usa ML-KEM-1024 | ADR de criptografia com **dois perfis** (híbrido padrão; CNSA 2.0 sem híbrido); ML-KEM-768 não é CNSA 2.0 |
| 2026-12-20 | **Experimento E1:** OpenSSH 10.6p2 assina, verifica, emite certificado de CA, assina commit do git e faz login ssh com `ssh-mldsa44-ed25519` (14/14); custo é tamanho (assinatura 5,4 KB, commit ≈ 11×) | D13 integra o `ssh-keygen`; decisão de quais ramos assinar entra no ADR |
| 2026-12-20 | **Sistemas de referência lidos (relatório 09).** Qubes declara que **não** isola dentro do mesmo domínio; gVisor diz que filtros de kernel deixam a carga "a uma chamada" do host; seL4 publica **lista de premissas**; Capsicum/Fuchsia: modelo existe, custo é adaptar o programa; dm-verity exige que o resumo da raiz seja confiável por fora | 7 propostas (P-1 a P-7), **aprovadas** e viradas em 6 requisitos (catálogo: 71); spike R-C1-16 na F1; **correção** no relatório 03 (store do Nix é por entrada, não por conteúdo) |
| 2026-12-20 | Propostas do relatório 09 **aprovadas** pelo responsável | R-C0-17, R-C1-14, R-C1-15, R-C1-16, R-C2-08, R-X-06 no catálogo (65 → 71); ainda sem revisão externa |
| 2026-12-20 | **FAQ e configurações do seL4 lidos:** no **x86-64 só há prova funcional do C** (sem segurança, sem modo hipervisor); IOMMU, depuração e boot ficam fora de toda configuração verificada. Lacuna **nossa**: sem ameaça de periférico/DMA com o computador ligado | Reforça a base Linux; candidata **T-28** e requisito de dispositivos **aguardando aprovação**; refinamento de R-X-06 sugerido (aplicado depois) |
| 2026-12-20 | **T-28 aprovada** (periférico malicioso com o computador ligado: DMA, USB, mídia) | Nova ameaça T-28, adversário X10 e requisito **R-C0-18** (71 → 72); mecanismos concretos a verificar na F1 |
| 2026-12-20 | **Refinamento de R-X-06 aprovado** | Toda afirmação de segurança publicada declara também a **configuração** a que vale (hardware, kernel, perfil de criptografia, boot); total continua 72 |
| 2026-12-20 | **CNSA 2.0 relido:** datas da FAQ (2027, 2030, 2031) **conferem**; o rótulo certo é "October 2026 Update" (o relatório dizia out/2025). Novo aviso CSA da NSA (dez/2026): roteiro de seis ações (inventário, TLS 1.3, PKI, certificados, firmware, sistemas não atualizáveis) | Reforça D13 e o perfil CNSA 2.0 (ML-KEM-1024, ML-DSA-87) no ADR; sem mudança em requisitos |
| 2026-12-20 | **Guia conjunto de perguntas a fornecedores (ASD, CISA, NSA) lido:** diz que híbrido PQ/T é **transitório, não recomendado a longo prazo**; pede CBOM, firmware/boot atualizáveis para PQC e PQC no licenciamento base | Propostas (sem requisito ainda): CBOM e declaração de prontidão por artefato; caminho de saída do híbrido no ADR |
| 2026-12-20 | **Propostas do guia de fornecedores aprovadas** pelo responsável | R-C0-19 (saída do híbrido) e R-X-07 (declaração de prontidão PQC por artefato); 72 → 74; ainda sem revisão externa |
| 2026-12-20 | **CSI Quantum-Readiness (CISA/NSA/NIST, 2023) lido:** folha de 3 páginas, anterior aos padrões finais; avisa que ferramentas de inventário podem não achar criptografia **embutida** em produtos | Nenhuma mudança de requisito; reforça R-C3-06 e R-X-07 |
| 2026-12-20 | **Mais sistemas de referência lidos (relatório 10).** O Talos ainda entrega o SELinux **permissivo** por padrão (o próprio texto diz que isso não dá proteção extra) e o Bottlerocket o entrega **enforcing sem desligar**; o ChromeOS admite que **dados graváveis** e **replay de resumos** são pontos fracos do boot verificado; o Genode mostra revogação que atinge **todas** as cópias da capability; o Kata lista cada dispositivo virtual como superfície | **Oito propostas** (P-8 a P-15) sobre endurecimento do kernel, política que aplica, dispositivos de microVM, desafio de reprodutibilidade, recuperação sem atestado remoto, anti-rollback em hardware, estado hostil e revogação transitiva; **nenhuma no catálogo ainda** |
| 2026-12-20 | **Propostas P-8 a P-15 aprovadas** pelo responsável | R-C0-20 a R-C0-23, R-C1-17 e R-C1-18 novos; refinados R-C0-06 e R-C1-03; 74 → 80; ainda sem revisão externa |
| 2026-12-20 | **Flatcar e Cloud Hypervisor lidos (relatório 11).** O Flatcar marca a atualização como boa **só porque o cliente subiu** e admite que selar o disco a medições é **frágil com atualização**; chama de "100 % reprodutível" uma construção que **difere em bits**; o Cloud Hypervisor deixa **todos os dispositivos desligados por padrão**, sandboxa o próprio VMM e avisa que sem **remapeamento de interrupções** um dispositivo toma o convidado | **Sete propostas** (P-16 a P-22): saúde antes de marcar o slot bom, selagem do disco que sobrevive a atualização, "reprodutível" só com zero bits de diferença, tabela SLSA com lacunas, remapeamento de interrupções, VMM sob seccomp por thread e Landlock, arquivos por descritor; **nenhuma no catálogo ainda** |
| 2026-12-20 | **Propostas P-16 a P-22 aprovadas** pelo responsável | R-C0-24, R-C0-25, R-C1-19, R-C1-20 e R-X-08 novos; refinados R-C0-01 e R-C0-18; 80 → 85; ainda sem revisão externa |
| 2026-12-20 | **Pacote de revisão externa preparado.** Guia com 6 pacotes (ameaças, criptografia, isolamento, boot e build, requisitos, fontes), lista das nossas fraquezas conhecidas (por exemplo **47 de 85 requisitos são P0**), perguntas por pacote, modelo de issue, registro público e critério de G0 **proposto** | **Nada foi publicado nem enviado a ninguém**; o convite é rascunho; o G0 continua sem passar e **nenhum revisor externo existe ainda** |
