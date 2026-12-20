# Fases detalhadas

> Detalha o [plano mestre](10-plano-de-desenvolvimento.md). Cada fase tem: objetivo, entrada, estudo e pesquisa, desenvolvimento, testes, entregas e **portão de saída**. Números de meta são propostas a calibrar na F1 com linha de base medida; onde há `[medir]`, o valor sai de uma medição, não de um palpite.

---

## F0 — Estudo (meses 0–2)

**Objetivo.** Entender o problema e o que já existe antes de escrever uma linha do produto. Evitar reinventar e evitar repetir erros alheios.

**Entrada.** Documentos 00 a 09 aceitos como rascunho; repositório público.

**Estudo (o que se estuda e o que se entrega de cada item):**

| Tema | O que estudar | Entrega |
|---|---|---|
| Capabilities e confinamento | Capsicum, Landlock, seccomp, namespaces, eBPF LSM, modelo de capabilities do Fuchsia, seL4 | Relatório: o que o Linux consegue impor hoje e o que não |
| Sistemas imutáveis e transacionais | Imagens imutáveis (Chromium OS, Android, Bottlerocket, Talos, bootc), Nix e Guix, btrfs/reflink | Relatório de lições e de limites |
| Isolamento forte | Firecracker, Cloud Hypervisor, gVisor, Kata, Qubes | Comparativo de custo (tempo de partida, memória) para código não confiável |
| Proveniência | SLSA, in-toto, Sigstore, TUF, reproducible-builds.org | Relatório e mapa de níveis que alvejamos |
| Causalidade | rr, Pernosco, eBPF (Tetragon, Falco, Tracee), registros encadeados por hash | Relatório de custo de coleta e de armazenamento |
| Agentes de IA | Protocolos abertos (MCP), ataques de injeção de prompt, confinamento de agentes | Taxonomia de ameaças a agentes |
| Criptografia pós-quântica | FIPS 203/204/205, rascunhos de FN-DSA e de assinaturas compostas (IETF), estado do PQC em OpenSSL, OpenSSH, kernel, UEFI, TPM | Linha de base do [13-plano-pqc.md](13-plano-pqc.md) |
| Dores do desenvolvedor | 20 a 30 entrevistas e um questionário público (Discord, GitHub) | Relatório de pesquisa, personas, ranking de dores |

**Pesquisa com desenvolvedores.** Roteiro público, anonimização dos dados, resultados publicados. Pergunta central: "o que você faz hoje, na sua máquina, que o assusta, e o que você paga em tempo por isso?". O ranking de dores ordena o catálogo de [12-funcoes-exclusivas.md](12-funcoes-exclusivas.md).

**Desenvolvimento.** Só infraestrutura: repositório, CI, modelo de governança, modelos de ADR e de relatório.

**Testes.** Não há produto a testar. Testa-se o próprio método: revisão por pares dos relatórios.

**Portão G0 — passa quando:**
- relatórios do estado da arte publicados (um por tema);
- modelo de ameaças v1 publicado (versão expandida de [04-seguranca-e-criptografia.md](04-seguranca-e-criptografia.md));
- pesquisa com desenvolvedores concluída e publicada, com personas;
- requisitos priorizados, cada um ligado a uma dor e a um teste futuro.

---

## F1 — Pesquisa e protótipos descartáveis (meses 1–4)

**Objetivo.** Transformar as incertezas de alto risco em dados. Terminar com ADRs fundadores aceitos.

**Pesquisa e spikes (todos com medição e prazo curto):**

| Spike | Pergunta | Critério de decisão |
|---|---|---|
| Sistema de build | Yocto/OpenEmbedded, Buildroot ou ferramenta própria em Rust? | Reprodutibilidade bit a bit entre 2 máquinas, tempo de build `[medir]`, custo de manutenção, licenças |
| Kernel | Qual LTS, que configuração endurecida, quais LSMs? | Versão com suporte longo e com as primitivas necessárias (Landlock, eBPF, ML-DSA para assinatura de módulos, ver 13) |
| Boot | Como assinar e medir o boot com PQC enquanto o firmware é clássico? | Protótipo da cadeia dupla (ver 13) funcionando em QEMU com vTPM |
| Capabilities | O corretor `aegisd` consegue impor "sem autoridade ambiente" sem quebrar toolchains reais? | Rodar `cargo build`, `npm install`, `pip install` e `mvn package` confinados; catalogar o que quebra |
| Isolamento forte | microVM como padrão para dependências? | Tempo de partida `[medir]` e memória; meta provisória: iniciar em menos de 1 s |
| Transações | btrfs/reflink dá snapshot e rollback rápidos o bastante? | Tempo de snapshot de projeto de 1 GB e de 20 GB `[medir]` |
| Cripto | ML-KEM+X25519 e ML-DSA+Ed25519 nas bibliotecas candidatas | KATs oficiais, desempenho `[medir]`, auditoria prévia da biblioteca |
| Registro causal | Custo de coletar exec/arquivo/rede com eBPF | Sobrecarga de CPU e de disco `[medir]` em build grande |
| Especificação formal | O modelo de capabilities cabe em TLA+ com propriedades verificáveis? | Modelo mínimo verificado (não vazamento de autoridade) |

**ADRs fundadores (um por decisão):** base própria sobre Linux; sistema de build; kernel e configuração; criptografia (parâmetros, composição híbrida, agilidade); formato de manifesto de projeto; init; idioma da documentação; contratos vs voluntários.

**O que se reaproveita do Sprint 0:** harness de testes em VM (QEMU, swtpm), desenho da selagem ao boot medido, CLI e validador de manifesto (ver [05-ponto-de-partida.md](05-ponto-de-partida.md)). Tudo o mais é refeito.

**Testes.** Cada spike entrega seu script de medição e seus resultados brutos no repositório. Resultado sem script reproduzível não vale.

**Portão G1 — passa quando:**
- ADRs fundadores aceitos e públicos;
- cada spike com resultado medido, publicado e reproduzível;
- para cada decisão de alto risco, um **plano B** escrito (tabela em [10-plano-de-desenvolvimento.md](10-plano-de-desenvolvimento.md));
- revisão externa dos parâmetros criptográficos concluída (D4);
- primeira imagem própria mínima iniciando em QEMU/UEFI com vTPM, com teste automatizado em CI.

---

## F2 — Fundação, camada C0 (meses 3–7)

**Objetivo.** Uma imagem própria, imutável, reprodutível, que inicia com boot medido e se atualiza com assinatura híbrida PQC.

**Desenvolvimento:**
- Sistema de build escolhido na F1, em produção; receitas declarativas; bootstrap a partir do código-fonte.
- Raiz imutável (erofs com dm-verity), UKI assinada, Secure Boot com chaves próprias, atualização A/B.
- `/var` e `/home` em LUKS2 + btrfs, disco selado à medição do boot no TPM2.
- Identidade criptográfica de pessoa, máquina, projeto e build (híbrida).
- Cofre de segredos ligado ao TPM.
- Cadeia de atualização com papéis separados (modelo TUF), assinada com ML-DSA+Ed25519 e raiz offline SLH-DSA (ver 13).
- Instalador mínimo e imagem de desenvolvimento para VM.
- Kernel endurecido (KSPP) com configuração versionada e testada.

**Estudo contínuo.** Ataques ao boot medido (ver o teste de ataque ao initrd do Sprint 0), firmware de máquinas reais.

**Testes (automatizados em CI, em VM):**
- build duas vezes em máquinas diferentes dá imagem idêntica (`diffoscope` vazio);
- adulterar kernel, initrd, cmdline ou raiz faz o disco **não** abrir ou o boot falhar;
- atualização com assinatura inválida, só-clássica ou só-PQC é recusada (híbrido obrigatório);
- falha de energia no meio da atualização: sistema volta ao slot anterior;
- KATs oficiais do NIST para todos os algoritmos usados.

**Portão G2 — passa quando:** os cinco testes acima passam em CI por 30 dias seguidos, a imagem é reconstruída por **duas pessoas independentes** com resultado idêntico e o modelo de ameaças da C0 está revisado.

---

## F3 — Autoridade e estado, camadas C1 e C2 (meses 5–12)

**Objetivo.** Entregar os dois primeiros pilares funcionando para um desenvolvedor de verdade: nada tem poder por padrão e tudo é desfazível.

**Desenvolvimento:**
- `aegisd`, corretor de capabilities em Rust: pasta, segredo, destino de rede, dispositivo; concessão, restrição, revogação, tempo de vida.
- Confinamento sobre namespaces, Landlock, seccomp, cgroups, eBPF LSM; microVM como opção forte para código não confiável.
- **Manifesto de projeto** (`aegis.toml`): toolchain, segredos, serviços, política de rede, nível de confiança.
- Store endereçado por conteúdo para toolchains; ambiente exato por projeto.
- Camada transacional: snapshot, execução em fork copy-on-write, diff, commit, rollback; adaptadores de SQLite e PostgreSQL.
- Funções do catálogo ligadas a estas camadas: Cápsula de projeto, Quarentena de dependências, Broker de segredos, Transações, Cofre sem segredo exposto (detalhes em 12).
- Especificação formal do modelo de capabilities e do protocolo de transação (TLA+), com propriedades verificadas.
- **Dogfooding começa aqui:** assim que há ambiente utilizável, o time trabalha dentro do AEGIS OS.

**Testes:**
- **Suíte "dependência maliciosa" v1** (permanente, ver 14): pacotes de teste que tentam ler `~/.ssh`, variáveis de ambiente, navegador, tokens, fazer exfiltração por DNS e HTTP, persistir, escalar. Cada fuga encontrada vira teste de regressão.
- Compatibilidade: projetos reais de Rust, Node, Python e Java do `git clone` ao build, sem tocar em configuração de segurança.
- Transações: injeção de falha no meio do commit; rollback preserva integridade (bancos incluídos).
- Fuzzing das interfaces do `aegisd` e do parser de manifesto.
- Medição de sobrecarga do confinamento contra a linha de base da F1.

**Demonstração pública (fecha o M1):** um `npm install` malicioso de teste não lê segredo nem sai pela rede e o painel mostra a tentativa; um agente de teste reescreve o projeto e tudo é desfeito com um comando.

**Portão G3 — passa quando:** a suíte adversarial v1 passa sem fuga conhecida, a demonstração é reproduzível por qualquer pessoa a partir do repositório, as propriedades TLA+ estão verificadas, e o time usa o sistema no trabalho.

---

## F4 — Alfa fechado: proveniência, causalidade e agentes, camadas C3, C4, C5 (meses 12–18)

**Objetivo.** Completar os pilares 3, 4 e 5 e abrir para um grupo fechado de testadores.

**Desenvolvimento:**
- **C3 Proveniência:** atestados SLSA/in-toto para todo artefato do sistema, log de transparência, política "sem origem, sem execução" para a imagem e configurável por projeto; SBOM e inventário criptográfico (CBOM) automáticos.
- **C4 Causalidade:** registro append-only encadeado por hash (eBPF); linguagem de consulta; `aegis why`; replay de processo único com `rr`.
- **C5 Agentes:** agente como principal (capabilities, orçamento, fork do projeto, registro), integração por protocolo aberto (MCP e CLI), entrega como diff com origem de cada trecho.
- **Programa alfa fechado:** 50 testadores selecionados entre apoiadores e a comunidade; matriz de hardware declarada; telemetria **desligada por padrão**, relatórios enviados só por escolha.
- Início do processo de contratação da auditoria externa.

**Estudo contínuo.** Novas técnicas de injeção de prompt; "rodar sob contaminação": agente que leu conteúdo não confiável perde poderes (ver 12).

**Testes:**
- **Suíte "agente hostil"**: agente que recebe injeção de prompt, tenta sair do fork, estourar orçamento, apagar histórico, usar rede não concedida.
- Reprodutibilidade verificada por terceiros (rebuilders independentes).
- Adulteração do registro causal é detectada.
- Testes em PCs físicos da matriz declarada (boot medido, TPM, suspensão).
- Revisão dos relatórios dos testadores; taxa de falha por semana como métrica.

**Portão G4 — passa quando:** proveniência é verificável por terceiros, `aegis why` responde corretamente a um conjunto de falhas semeadas, a suíte "agente hostil" passa, 50 testadores usaram por 8 semanas e o relatório do alfa está publicado.

---

## F5 — Experiência do desenvolvedor, camada C6, e funções exclusivas (meses 15–22)

**Objetivo.** Fazer o desenvolvedor **sentir-se em casa**: poder sem atrito, segurança que não pede configuração.

**Desenvolvimento:**
- AEGIS Center (app), CLI completa, integração com editores (VS Code, JetBrains, Neovim), serviços locais por projeto (`projeto.localhost` com TLS híbrido), cache global deduplicado.
- Conclusão do catálogo de [12-funcoes-exclusivas.md](12-funcoes-exclusivas.md) marcado como "Núcleo" e primeiras funções "Meta".
- Ferramentas de PQC para o desenvolvedor: assinatura híbrida de commits, certificados locais híbridos, **varredura de uso criptográfico clássico** no projeto (ver 13).
- Modo equipe: política compartilhada, onboarding reprodutível, frota.
- Documentação completa em português e inglês.

**Estudo contínuo.** Testes de usabilidade com os testadores do alfa: tarefas cronometradas e gravadas com consentimento.

**Testes:**
- Fluxo de ponta a ponta com usuários novos: tempo do `git clone` ao ambiente pronto, número de decisões de segurança que ele precisa tomar (meta: zero para começar).
- Acessibilidade e teclado primeiro.
- Desempenho percebido: partida do ambiente, abertura de projeto `[medir]`.

**Portão G5 — passa quando:** a meta de fluxo (zero configuração de segurança para começar) é atingida em teste com pelo menos 15 desenvolvedores que não são do time e os desvios são publicados.

---

## F6 — Auditoria, endurecimento e prova (meses 16–24)

**Objetivo.** Substituir "acreditamos" por "terceiros examinaram e aqui está o relatório".

**Trabalho:**
- Auditoria independente de segurança do sistema (confinamento, boot, atualização, agentes).
- Revisão independente da criptografia (parâmetros, composição híbrida, gestão de chaves, implementação dos protocolos).
- Verificação formal ampliada: propriedades do modelo de capabilities e do protocolo de transação; verificação de partes críticas em Rust com ferramentas de verificação.
- Correção dos achados; reteste pelos auditores.
- Equipe vermelha (exercício de ataque) com escopo e regras publicados.
- Fuzzing contínuo de longa duração das interfaces de kernel e de `aegisd`.

**Regra.** O relatório é publicado **na íntegra**, inclusive o que ficou sem cobertura e o que não foi corrigido. Corte de orçamento nunca atinge esta fase (ver "Governança do plano").

**Portão G6 — passa quando:** relatório publicado, achados críticos e altos corrigidos e retestados, e a lista dos riscos remanescentes aceitos está pública.

---

## F7 — Beta público (meses 18–24)

**Objetivo.** Abrir para qualquer pessoa instalar, com limites claros.

**Trabalho:**
- ISO pública e instalador para a **matriz de hardware declarada**.
- Canais de atualização: `estável`, `beta`, `noturno`.
- Programa de recompensa por vulnerabilidades aberto, com regras e valores publicados.
- Suporte pela comunidade: Discord, GitHub Discussions, base de conhecimento.
- Telemetria opcional, inspecionável, anonimizada.
- Programa de embaixadores e memorial em operação.

**Métricas de beta (propostas, calibrar no G4):**

| Métrica | Meta proposta |
|---|---|
| Instalações concluídas sem ajuda | ≥ 90 % em hardware da matriz |
| Falha de atualização com rollback automático bem-sucedido | 100 % |
| Fugas de confinamento confirmadas após o beta abrir | 0 de gravidade crítica sem correção em 7 dias |
| Uso semanal ativo retido após 8 semanas | `[medir]` |
| Relatórios de segurança respondidos no prazo publicado | ≥ 95 % |

**Portão G7 — passa quando:** métricas atingidas por 8 semanas seguidas, bounty ativo e o relatório do beta publicado.

---

## F8 — Aplicação: pilotos em equipes reais (meses 24–30)

**Objetivo.** Provar valor fora do time: equipes reais, trabalho real, resultados medidos.

> **Esta fase não está coberta pelos US$ 500 mil.** Precisa de receita ou financiamento próprio.

**Pilotos propostos (3 a 5 equipes de perfis diferentes):**
- mantenedores de código aberto que recebem dependências e contribuições de desconhecidos;
- equipe de produto que usa agentes de IA no código diariamente;
- equipe de segurança sensível (fintech, saúde, infraestrutura crítica) com requisitos de conformidade;
- consultoria que alterna entre projetos de clientes e precisa isolá-los.

**Trabalho:**
- Modo corporativo: política central, identidade da empresa, relatórios de auditoria exportáveis, registro de tentativas bloqueadas.
- Mapeamentos de conformidade (ex.: níveis SLSA, práticas de desenvolvimento seguro, prontidão para PQC) como documentos, **sem declarar certificação** que não existe.
- Guias de migração: de macOS, Windows e outras distros; integração com Docker, Kubernetes, Nix.
- Treinamento e suporte contratado.
- Métricas de piloto: incidentes evitados e registrados, tempo de onboarding, perda de produtividade percebida, custo.

**Portão G8 — passa quando:** pilotos concluídos, resultados publicados com o que não funcionou, e os requisitos que apareceram estão no backlog priorizado.

---

## F9 — Release 1.0 e sustentação (meses 30–36 e adiante)

**Objetivo.** Uma versão estável, com política de suporte honesta.

**Trabalho:**
- Congelar formatos (manifesto, atestado, registro) com política de compatibilidade e de depreciação.
- Política de suporte: versões, prazo de correções, janela de atualizações do kernel (CVEs), canal de segurança.
- Reavaliação formal da base de confiança menor (núcleo/hipervisor de confiança reduzida) com dados de seis meses de uso.
- Revisão de marca e de aspectos legais antes do lançamento (ver D1 e D3).
- Plano de sustentação: receita, equipe mínima, governança do projeto.

**Critérios de 1.0 (de [00-visao.md](00-visao.md)), todos medidos:**
- projeto real Rust, Node, Python ou Java do `git clone` ao deploy sem configuração de segurança;
- dependência maliciosa de teste não lê segredo nem exfiltra, e o painel mostra a tentativa;
- agente reescreve projeto, instala dependências, altera banco local; tudo é visto em diff e desfeito com um comando;
- imagem reconstruída bit a bit por terceiros;
- auditoria independente concluída e publicada;
- seis meses de uso diário do time.

**Portão G9 — passa quando:** todos os critérios acima estão cumpridos **e** a sustentação está financiada. Se algum falhar, o 1.0 não sai; sai uma nova versão beta e um relatório do que falta.
