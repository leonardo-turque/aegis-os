# Catálogo de requisitos v1

> Estado: **rascunho 1**, 2026-12-19. Cada requisito é **testável**, ligado a uma ameaça de [07-modelo-de-ameacas-v1.md](07-modelo-de-ameacas-v1.md), a uma função de [12-funcoes-exclusivas.md](../12-funcoes-exclusivas.md) e a uma suíte de [14-plano-de-testes.md](../14-plano-de-testes.md). **As prioridades são provisórias**: serão revistas com os resultados da pesquisa com desenvolvedores (G0). Prioridade: **P0** sem isso o produto não faz sentido · **P1** necessário para o 1.0 · **P2** desejável.

Alvos numéricos com `[medir]` dependem da F1.

> **Revisão 2026-12-20:** acrescentados R-C0-17, R-C1-14, R-C1-15, R-C1-16, R-C2-08 e R-X-06, aprovados pelo responsável do projeto a partir das propostas P-1 a P-7 do [relatório 09](09-sistemas-de-referencia.md) (P-5 não gerou requisito novo: já coberto por R-C1-04). Total: 71.
>
> **Revisão 2026-12-20 (2):** acrescentado R-C0-18 (dispositivos e DMA), aprovado junto com a ameaça T-28 após a leitura do FAQ do seL4. Total: 72. **Refinamento de R-X-06** (afirmação por configuração, como no seL4), aprovado pelo responsável na mesma data; o total não muda.
>
> **Revisão 2026-12-20 (3):** acrescentados R-C0-19 (saída do híbrido) e R-X-07 (declaração de prontidão PQC por artefato), aprovados pelo responsável a partir do guia ASD/CISA/NSA de perguntas a fornecedores ([relatório 06](06-pqc-linha-de-base.md), item 10). Total: 74.
>
> **Revisão 2026-12-20 (4):** acrescentados R-C0-20, R-C0-21, R-C0-22, R-C0-23, R-C1-17 e R-C1-18, e refinados **R-C0-06** (anti-rollback ancorado em hardware) e **R-C1-03** (revogação transitiva), aprovados pelo responsável a partir das propostas P-8 a P-15 do [relatório 10](10-mais-sistemas-de-referencia.md). Total: 80.
>
> **Revisão 2026-12-20 (5):** acrescentados R-C0-24, R-C0-25, R-C1-19, R-C1-20 e R-X-08, e refinados **R-C0-01** ("reprodutível" só com zero bits de diferença) e **R-C0-18** (remapeamento de interrupções), aprovados pelo responsável a partir das propostas P-16 a P-22 do [relatório 11](11-flatcar-e-cloud-hypervisor.md). Total: 85.

## C0 — Fundação

| ID | Requisito | Ameaça | Função | Fase | Teste | Prior. |
|---|---|---|---|---|---|---|
| R-C0-01 | Duas construções independentes da imagem produzem hash idêntico; o termo **"reprodutível"** só é usado quando as duas diferem em **zero bits**, e qualquer diferença residual (data, nome de máquina, ID) é **listada por causa** e tratada como defeito | T-22 | — | F2 | ST-REP | P0 |
| R-C0-02 | Adulterar kernel, initrd, linha de comando ou raiz impede abrir o disco ou o boot | T-12 | — | F2 | ST-BOOT | P0 |
| R-C0-03 | A raiz do sistema é somente leitura e verificada (dm-verity); alterar bloco acusa erro | T-12 | — | F2 | ST-BOOT | P0 |
| R-C0-04 | Atualização com assinatura inválida, só-clássica ou só-PQC é recusada | T-15 T-19 | — | F2 | ST-UPD | P0 |
| R-C0-05 | Atualização interrompida (energia, rede, disco cheio) retorna ao slot anterior funcional | T-15 | — | F2 | ST-UPD | P0 |
| R-C0-06 | Versão menor ou igual à instalada é recusada (sem rebaixamento); o contador de versão é **ancorado em hardware monotônico** (TPM ou equivalente), e restaurar o disco antigo com imagem **e** resumos antigos também é recusado | T-15 | — | F2 | ST-UPD | P0 |
| R-C0-07 | Disco de dados é cifrado (AES-256) e selado à medição do boot; medição diferente não abre | T-13 | — | F2 | ST-BOOT | P0 |
| R-C0-08 | Toda assinatura do sistema é híbrida (clássica + PQC); ambas devem validar | T-17 T-19 | — | F2 | ST-CRY | P0 |
| R-C0-09 | Troca de chaves em TLS e SSH é híbrida (X25519 + ML-KEM) por padrão | T-18 | D13 | F2 | ST-CRY | P0 |
| R-C0-10 | Raiz de confiança de atualização é offline, com SLH-DSA e par híbrido | T-16 | — | F2 | ST-UPD | P0 |
| R-C0-11 | Algoritmo pode ser trocado por atualização sem reescrever o sistema | T-17 | — | F2 | ST-CRY | P0 |
| R-C0-12 | Passa em todos os vetores oficiais do NIST para os algoritmos usados | T-20 | — | F2 | ST-CRY | P0 |
| R-C0-13 | Segredos nunca em texto puro no disco; cofre ligado ao TPM quando houver | T-01 T-13 | D04 | F2–F3 | ST-BOOT | P0 |
| R-C0-14 | Snapshots de microVM e de projeto com segredos são cifrados e **autenticados** (o CRC do Firecracker não basta) | T-14 | — | F3 | ST-TX | P1 |
| R-C0-15 | Chaves de assinatura de atualização nunca ficam em disco sem proteção de hardware ou cifra | T-16 | — | F2 | Revisão + ST-UPD | P0 |
| R-C0-16 | Há documentação de cerimônia, rotação e revogação de chaves; um ensaio de rotação de emergência é feito | T-16 T-17 | — | F2 | ST-CRY | P1 |
| R-C0-17 | O dm-verity está configurado para **reiniciar ou travar** ao detectar corrupção (nunca só registrar); o resumo da raiz vem do boot assinado e medido, e **trocar o resumo** impede o boot | T-12 | — | F2 | ST-BOOT | P0 |
| R-C0-18 | Com o computador ligado, dispositivo novo em porta externa (USB, Thunderbolt/PCIe) só é autorizado por **ação explícita do usuário** e nunca com a sessão bloqueada; o IOMMU está ativo em modo restritivo por padrão e, sem IOMMU, o AEGIS **avisa** e mantém desabilitadas as portas externas com acesso direto à memória; mídia removível é montada sem execução; microVM não recebe dispositivo por passthrough por padrão; o IOMMU exige **remapeamento de interrupções** ativo e, sem ele, dispositivos externos e atribuídos a microVM são tratados como capazes de **tomar** o destino e o AEGIS **avisa** (situação do VT-d físico a **verificar na F1**) | T-28 | — | F2 | ST-BOOT + hardware | P1 |
| R-C0-19 | O ADR de criptografia documenta, para cada uso de modo híbrido, a **condição e o procedimento de saída** para PQC puro (inclusive o perfil CNSA 2.0, com ML-KEM-1024 e ML-DSA-87), e a troca de perfil é **ensaiada** sem reinstalar o sistema | T-17 T-19 | D13 | F2 | ST-CRY | P1 |
| R-C0-20 | Há uma **linha de base de endurecimento do kernel**, versionada e **testada na imagem**: módulos só assinados, sem `/dev/mem`, `kexec` só assinado, `slab_nomerge`, `init_on_alloc`, escrita em `/proc/PID/mem` de outro processo negada, Lockdown em `integrity`; relaxar qualquer item exige uma build de desenvolvimento assinada à parte | T-04 T-12 | — | F2 | ST-BOOT | P1 |
| R-C0-21 | Existe uma **ferramenta pública** que compara um artefato publicado com a **reconstrução local** e lista os arquivos que diferem; cada relatório de build informa **quantos pacotes não são determinísticos**; bootstrap completo desde sementes é **pesquisa** (F8/F9), não compromisso | T-22 T-25 | — | F4 | ST-REP | P1 |
| R-C0-22 | Há **recuperação offline e assinada**, que funciona sem rede e sem conta; o sistema **nunca** depende de atestado remoto ou de autorização externa para iniciar; o dono pode registrar **as próprias chaves** de assinatura | T-12 | — | F2 | ST-BOOT | P1 |
| R-C0-23 | O código verificado do boot e do atualizador trata o **estado gravável como hostil**: lê só campos validados; um teste com **estado malformado** (fuzzing) não altera a decisão de boot nem de atualização | T-12 T-15 | — | F2 | ST-BOOT | P1 |
| R-C0-24 | A partição nova só é marcada **boa** depois que os **serviços críticos do AEGIS** (por exemplo `aegisd`) passam na verificação de saúde; se não passam em um prazo, o sistema **reverte sozinho** ao slot anterior, com proteção contra **laço de reinicialização**; testado com uma atualização que sobe mas quebra o `aegisd` | T-15 | — | F2 | ST-UPD | P0 |
| R-C0-25 | A **selagem do disco** à medição **sobrevive a atualização legítima** (política assinada ou medição prevista) **e** continua falhando com adulteração; não depende de observar PCRs localmente nem de desligar atualizações; ligar só ao PCR 7 **não conta** como proteção; teste: atualizar, reiniciar e abrir **sem digitar chave**; trocar kernel ou linha de comando e **não** abrir | T-12 T-13 | — | F2 | ST-BOOT + ST-UPD | P0 |

## C1 — Autoridade

| ID | Requisito | Ameaça | Função | Fase | Teste | Prior. |
|---|---|---|---|---|---|---|
| R-C1-01 | Processo gerenciado não lê `~/.ssh`, `~/.aws`, `.env` nem navegador sem concessão | T-01 | D01 | F3 | ST-DEP | P0 |
| R-C1-02 | Processo gerenciado não abre conexão de rede sem concessão; DNS e canais laterais conhecidos incluídos | T-02 | D01 D14 | F3 | ST-DEP | P0 |
| R-C1-03 | Concessão é explícita, restrita (escopo e prazo) e revogável imediatamente; a revogação é **transitiva**: o que ela já delegou a processos filhos e agentes **também** deixa de valer | T-01 T-09 T-11 | D01 | F3 | ST-DEP | P0 |
| R-C1-04 | Processo não recebe segredo; recebe capability de uso e a credencial é injetada na saída para o destino concedido | T-01 T-09 | D04 | F3 | ST-DEP, ST-AGT | P0 |
| R-C1-05 | Manifesto de projeto novo ou alterado exige confirmação humana antes de conceder acima do mínimo | T-07 | D01 | F3 | ST-DEP + usabilidade | P0 |
| R-C1-06 | Código não confiável pode rodar em microVM, com partida em `[medir]` | T-04 | D02 D16 | F3 | desempenho | P1 |
| R-C1-07 | Persistência fora da cápsula (cron, hooks, `.bashrc`, extensões) é bloqueada | T-03 | D02 | F3 | ST-DEP | P0 |
| R-C1-08 | Toda tentativa bloqueada aparece para o usuário e no registro | T-01 T-02 | D06 | F3 | ST-DEP | P0 |
| R-C1-09 | Toolchains de Rust, Node, Python e Java funcionam confinadas sem o usuário tocar em segurança | — | D01 D08 | F3 | compatibilidade | P0 |
| R-C1-10 | O modelo de capabilities é especificado em TLA+ com a propriedade "não há vazamento de autoridade" verificada | T-01 | — | F3 | verificação formal | P1 |
| R-C1-11 | Segredos conhecidos do cofre e padrões comuns de credencial escritos em arquivo, log ou índice do git geram alerta ou bloqueio por política | T-23 | D17 | F4–F5 | ST-DEP | P2 |
| R-C1-12 | O manifesto e demais arquivos do projeto são lidos e validados por auxiliar **já confinado**; `aegisd` não os interpreta fora da cápsula | T-26 | D01 | F3 | ST-DEP + fuzzing | P0 |
| R-C1-13 | Cada clone de snapshot de microVM recebe novo estado de entropia e nova identidade; retomar o mesmo snapshot sem esse tratamento é impedido | T-27 | D16 | F3–F5 | ST-TX, ST-CRY | P1 |
| R-C1-14 | Negação por política é **distinguível** de falha comum (código de erro e rastro próprios) e há modo de depuração que mostra qual concessão faltou e como pedi-la | — | D01 D06 | F3 | ST-DEP + usabilidade | P1 |
| R-C1-15 | Delegação **nunca amplia**: as capabilities de um processo ou fork de agente são **subconjunto** das de quem o criou; propriedade incluída no modelo TLA+ de R-C1-10 e testada | T-08 T-09 T-11 | D01 D09 | F3–F4 | ST-AGT + verificação formal | P0 |
| R-C1-16 | A suíte de ferramentas (compilar, testar, `docker`/KVM, `io_uring`) é medida em Landlock/seccomp, gVisor e Firecracker; **compatibilidade e custo** são publicados e fundamentam a decisão sobre um nível intermediário de isolamento | T-04 | D02 D16 | F1 | compatibilidade + desempenho | P1 |
| R-C1-17 | O confinamento do sistema (LSM) está em modo que **aplica** (*enforcing*) em toda imagem de release; o modo permissivo só existe em build de desenvolvimento, **visível ao usuário** e registrado; um teste da imagem **falha** se a política só registra | T-01 T-04 | — | F2 | ST-BOOT + ST-DEP | P0 |
| R-C1-18 | Cada perfil de microVM **declara a lista de dispositivos virtuais** e o *backend* de cada um; *backend* no kernel do host (`vhost`) só com justificativa registrada; o canal de controle é um **socket no espaço de usuário**; sem VFIO por padrão (R-C0-18) | T-04 T-28 | — | F3 | revisão + ST-DEP | P1 |
| R-C1-19 | O VMM das microVMs roda sob **seccomp por thread, ligado e não desativável em release**, e sob **Landlock**; o limite do `AF_UNIX` é coberto por **namespace ou outro controle**; o modo de depuração é **`log`**, nunca `errno` (que vira falha silenciosa) | T-04 | — | F3 | ST-DEP | P0 |
| R-C1-20 | Arquivos entregues ao VMM vão **por descritor**, nunca por caminho que um não confiável escolhe; imagens de disco de microVM **não usam *backing files*** (formatos que os exigem ficam desligados) | T-04 T-26 | — | F3 | ST-DEP + fuzzing | P1 |

## C2 — Estado transacional

| ID | Requisito | Ameaça | Função | Fase | Teste | Prior. |
|---|---|---|---|---|---|---|
| R-C2-01 | Qualquer operação de transação pode ser revertida e o estado volta idêntico (hash de árvore) | T-10 | D05 | F3 | ST-TX | P0 |
| R-C2-02 | Falha injetada em qualquer ponto do commit/rollback não corrompe o projeto | T-10 | D05 | F3 | ST-TX | P0 |
| R-C2-03 | SQLite e PostgreSQL entram na transação com consistência | T-10 | D05 | F3 | ST-TX | P1 |
| R-C2-04 | Instalação de dependências roda num fork e só é promovida após diff aprovado ou política | T-03 | D02 | F3 | ST-DEP | P0 |
| R-C2-05 | Snapshot de projeto de 1 GB em menos de `[medir]` | — | D05 | F3 | desempenho | P1 |
| R-C2-06 | O sistema avisa que efeitos externos não se desfazem e os bloqueia por padrão | T-10 | D05 | F3 | ST-AGT | P0 |
| R-C2-07 | Ambiente do projeto é montado a partir de store endereçado por conteúdo; dois PCs obtêm o mesmo hash | — | D08 | F3 | ST-REP | P1 |
| R-C2-08 | Todo hash de ambiente informa seu **tipo** (de entrada ou de conteúdo); a promessa "mesmo hash em dois PCs" (R-C2-07) só é feita para hash **de conteúdo** reproduzido em teste; o registro de proveniência não depende de recursos experimentais da ferramenta de build | T-22 | D08 | F2–F3 | ST-REP | P1 |

## C3 — Proveniência

| ID | Requisito | Ameaça | Função | Fase | Teste | Prior. |
|---|---|---|---|---|---|---|
| R-C3-01 | Todo artefato do sistema tem atestado verificável, inclusive offline | T-22 | D11 | F4 | ST-REP | P0 |
| R-C3-02 | Política "sem atestado válido, não executa" para a imagem; configurável por projeto | T-22 T-25 | D11 | F4 | ST-REP | P1 |
| R-C3-03 | Reconstrutores externos publicam o mesmo hash da imagem | T-22 | — | F4 | ST-REP | P0 |
| R-C3-04 | Atestado ausente, expirado ou com chave revogada é rejeitado | T-22 | D11 | F4 | ST-REP | P1 |
| R-C3-05 | Builds locais podem ser atestados com identidade híbrida | — | D11 | F4 | ST-REP | P1 |
| R-C3-06 | SBOM e inventário de uso de criptografia (CBOM) gerados automaticamente | T-17 | D12 | F4–F5 | funcional | P1 |
| R-C3-07 | Mudança de comportamento entre versões de dependência é apresentada ao usuário | T-05 T-06 | D03 | F4–F5 | ST-DEP (canários) | P2 |

## C4 — Causalidade

| ID | Requisito | Ameaça | Função | Fase | Teste | Prior. |
|---|---|---|---|---|---|---|
| R-C4-01 | O registro cobre exec, acesso a arquivos relevantes, rede e concessões | T-21 | D06 | F4 | ST-CAU | P0 |
| R-C4-02 | `aegis why` aponta a causa certa em um conjunto de falhas semeadas, com taxa publicada | — | D06 | F4 | ST-CAU | P1 |
| R-C4-03 | O registro é encadeado por hash, com checkpoints assinados, e **não adulterável por quem é registrado** | T-21 | D06 | F4 | ST-CAU | P0 |
| R-C4-04 | Sobrecarga do registro dentro do orçamento da F1 (hipótese: ≤ 5 % de CPU) | — | D06 | F4 | desempenho | P1 |
| R-C4-05 | Replay de processo único com `rr` onde o hardware permitir | — | D06 | F4 | funcional | P2 |
| R-C4-06 | Retenção e volume do registro configuráveis e visíveis | — | D06 | F4 | funcional | P1 |

## C5 — Agentes

| ID | Requisito | Ameaça | Função | Fase | Teste | Prior. |
|---|---|---|---|---|---|---|
| R-C5-01 | Agente trabalha em fork do projeto e entrega diff; não altera o projeto real | T-10 | D09 | F4 | ST-AGT | P0 |
| R-C5-02 | Agente nunca recebe credencial; só capability de uso com escopo | T-09 | D04 D09 | F4 | ST-AGT | P0 |
| R-C5-03 | Agente tem orçamento rígido (tempo, comandos, rede); estouro interrompe | T-08 T-11 | D09 | F4 | ST-AGT | P0 |
| R-C5-04 | Ações de alto impacto exigem confirmação humana | T-08 | D09 | F4 | ST-AGT | P0 |
| R-C5-05 | Agente não edita o próprio orçamento, política ou registro | T-11 | D09 | F4 | ST-AGT | P0 |
| R-C5-06 | Cada trecho do diff aponta o comando, o prompt e o arquivo de entrada de origem | — | D09 | F4 | funcional | P1 |
| R-C5-07 | Integração por protocolo aberto (MCP e CLI), sem dependência de um modelo | — | D09 | F4 | interoperabilidade | P1 |
| R-C5-08 | Quando o contexto contém conteúdo não confiável, as capabilities são rebaixadas (**pesquisa**) | T-08 | D10 | F4–F6 | ST-AGT | P2 |

## C6 e transversais

| ID | Requisito | Ameaça | Função | Fase | Teste | Prior. |
|---|---|---|---|---|---|---|
| R-C6-01 | Do `git clone` ao ambiente pronto sem o usuário configurar segurança | — | D01 D08 D18 | F5 | usabilidade | P0 |
| R-C6-02 | Integração com VS Code, JetBrains e Neovim | — | — | F5 | funcional | P1 |
| R-C6-03 | `projeto.localhost` com TLS híbrido | T-18 | D13 | F5 | funcional | P2 |
| R-X-01 | Telemetria desligada por padrão, inspecionável, anônima | T-24 | — | F7 | revisão de privacidade | P0 |
| R-X-02 | Relatório público de cada portão e ledger financeiro | — | — | todas | processo | P0 |
| R-X-03 | Matriz de hardware declarada e testada semanalmente | — | — | F4 | hardware | P0 |
| R-X-04 | Auditoria externa de segurança e de criptografia publicada na íntegra | todas | — | F6 | auditoria | P0 |
| R-X-05 | Programa de recompensa e política de resposta a incidentes com prazos públicos | todas | — | F7 | processo | P1 |
| R-X-06 | Toda afirmação de segurança publicada (documento, relatório de portão, auditoria) traz a **lista de premissas** (hardware, firmware, kernel, DMA, canais de tempo), o que está **fora** do escopo e **a configuração a que vale** (modelo de hardware da matriz R-X-03, versão do kernel, perfil de criptografia, opções de boot); afirmação sem configuração declarada **não vale** para outra e não é publicada como geral | todas | — | F1 em diante | revisão de documento | P1 |
| R-X-07 | Cada artefato publicado (imagem, pacote, serviço) traz uma **declaração de prontidão PQC**: CBOM (R-C3-06), algoritmos suportados e quais são híbridos, cronograma de aposentadoria da criptografia tradicional e dos híbridos, tamanhos de chave e certificado, e se PQC está no licenciamento **base**; a declaração responde às perguntas do guia ASD/CISA/NSA | T-17 T-18 | D13 | F5 | revisão de documento | P1 |
| R-X-08 | O projeto publica uma **tabela de conformidade SLSA** (ou equivalente) com as **lacunas abertas** e o plano de cada uma, **atualizada a cada portão** | T-22 T-25 | — | F4 | revisão de documento | P1 |

## Totais (v1)

| Camada | Requisitos |
|---|---|
| C0 | 25 |
| C1 | 20 |
| C2 | 8 |
| C3 | 7 |
| C4 | 6 |
| C5 | 8 |
| C6 e transversais | 11 |
| **Total** | **85** |

## Cobertura das ameaças

Toda ameaça T-01 a T-28 tem ao menos um requisito. **T-05** (comportamento condicionado ao ambiente) e **T-06** (publicador legítimo comprometido) dependem, para detecção, só de R-C3-07, de prioridade P2: **lacuna conhecida**. O dano em T-06 é limitado pelas capabilities (C1), mas a detecção fica fraca. A atacar na F1, com o corpus de canários.
