# F0 · Relatório 09 — Sistemas de referência

> Estado: **rascunho 1**, 2026-12-20, com fontes primárias lidas ([fontes.md](fontes.md)). Níveis: **A** primária lida · **B** secundária · **C** conhecimento prévio sem fonte. Neste relatório **fato da fonte** e **inferência nossa** ficam separados: a coluna "Lição" e as "Propostas" são **nossas**, não das fontes.

## Pergunta

Sete sistemas já resolveram partes do que o AEGIS promete: Capsicum, Fuchsia, seL4, Qubes OS, gVisor, Nix/NixOS e os SOs imutáveis (OSTree, bootc, Fedora Atomic, dm-verity). O que cada um **realmente** entrega, o que custa, e o que isso muda no nosso plano?

Este relatório também sustenta a afirmação de [12-funcoes-exclusivas.md](../12-funcoes-exclusivas.md): "o novo é a **integração** no nível do sistema, não cada peça". Aqui ela é testada contra o que existe para as **bases** (isolamento, estado, boot). O levantamento por **função** (D01–D18) é o relatório seguinte ("o que já existe"), ainda não feito.

## 1. Capsicum (FreeBSD, Cambridge/Google) — nível A

**Fontes:** páginas de manual `capsicum(4)` e `cap_enter(2)` (FreeBSD 15.2) e o artigo "Capsicum: practical capabilities for UNIX" (USENIX Security, 2010).

| Fato | Detalhe |
|---|---|
| Modelo | "Híbrido": capabilities **dentro** da API UNIX; descritores de arquivo viram capabilities (token infalsificável que se delega e se apresenta) |
| Dois primitivos | **Modo de capability** (`cap_enter`): sem acesso a espaços de nomes globais (arquivos, PIDs); **só** o que foi delegado por descritor. A marca é **herdada pelos filhos e não pode ser desligada**. E **capabilities** sobre descritores: `cap_rights_limit` restringe as operações |
| Superfície restante | `sysctl` limitado: **~60 de mais de 15 000** parâmetros permitidos; `openat` só abaixo do descritor dado; `shm_open` só anônimo |
| Diagnóstico | Falha de capability devolve `ENOTCAPABLE` (distinto de outros erros); com `kern.trap_enotcap` gera `SIGTRAP` para depurar |
| Serviços para o confinado | `libcasper`: serviços (resolver nome, abrir arquivo da linha de comando) fornecidos por um **processo auxiliar fora da cápsula** |
| Origem | FreeBSD 9.0; Watson, Anderson, Laurie, Kennaway |
| Custo (artigo, 2010) | `tcpdump` sandboxed com **~10 linhas**; Chromium com **~100 linhas** de modificação, contra centenas a milhares em outros mecanismos (tabela do artigo: Windows ACLs 22 350, seccomp 11 301, chroot 605, Seatbelt 560, SELinux 200). `gzip`: **2,4 ms** de custo fixo; chamadas com capability "poucos por cento" mais lentas |
| Limite declarado | "O maior problema é a **programabilidade**": converter o desenvolvimento local em desenvolvimento distribuído; o próprio `cap_enter(2)` avisa que fazer sandbox eficaz é "traiçoeiro" (direitos herdados, memória, `fexecve`) |

**Lição para o AEGIS (nossa):**
1. A ideia central ("sem autoridade ambiente") é a mesma do pilar 1, e **tem 15 anos de uso**: não estamos inventando o modelo.
2. O custo que o artigo aponta é de **adaptação do programa**. Nós **não podemos** pedir isso a `npm`, `cargo`, `pip`: o confinamento tem de vir **de fora** (lançador), como já planejado em C1 (R-C1-09). Isso é mais difícil do que o Capsicum, que adapta o programa.
3. Distinguir **"negado pela política"** de falha comum (o `ENOTCAPABLE`) vale ouro para o desenvolvedor depurar: ver Proposta P-2.
4. O padrão `libcasper` (auxiliar de fora faz o serviço que o confinado não pode) é o desenho do nosso `aegisd` como corretor de capabilities.

**Limites do que lemos:** o Capsicum é do FreeBSD; **não lemos** a situação em Linux (existem tentativas, **não verificadas**). Números de 2010, **hardware antigo**.

## 2. Fuchsia (Zircon) — nível A

**Fontes:** páginas "Secure", "Zircon Handles" e "Introduction to Fuchsia components" em fuchsia.dev.

| Fato | Detalhe |
|---|---|
| Modelo | Primitivos do kernel expostos como **object-capabilities**; "**sem autoridade ambiente**": só interage com objetos concedidos explicitamente |
| Handles | Número **sem sentido fora do processo**; no kernel guarda (objeto, **direitos**, processo dono). Dois handles ao mesmo objeto podem ter **direitos diferentes** |
| Como se obtém autoridade | Criando o objeto, ou **recebendo por canal** (`zx_channel_write`/`read`). `zx_handle_duplicate` e `zx_handle_replace` **podem reduzir** direitos (atenuação) |
| Ao nascer | "Um programa recém-criado **não consegue fazer nada**, nem alocar memória"; depende do criador para tudo |
| Componentes | Todo software roda como componente sandboxed; o **manifesto declara** as capabilities usadas e expostas; o `component_manager` faz o **roteamento de capabilities** |
| Pacotes | "Hermético": trazem tudo de que precisam |

**Lição para o AEGIS (nossa):**
1. **Manifesto declarativo + roteamento** é o nosso D01 (cápsula do projeto). Fuchsia confirma que dá certo **quando o sistema inteiro nasce assim**.
2. **Atenuação ao delegar:** quem delega só pode dar **igual ou menos**. É exatamente a regra de D09 (agente como principal: o fork do agente nunca tem mais que o pai) e a propriedade a provar em TLA+ (R-C1-10). Proposta P-3.
3. **A diferença que não some:** no Fuchsia todo programa foi escrito para esse modelo. No Linux, programas já nascem com autoridade ambiente; só conseguimos **tirá-la por confinamento** (Landlock, seccomp, namespaces) e isso é **mais frágil** que um modelo de handles. Não prometer o mesmo nível.

**Limites:** lemos a documentação; **não** avaliamos o estágio de adoção do Fuchsia (sem fonte).

## 3. seL4 — nível A

**Fontes:** páginas "Verification", "Proofs", "What the Proofs Assume", "What the Proof Implies" e o **FAQ** em sel4.systems, e "Verified Configurations" em docs.sel4.systems. (O fim da página "Proofs" não foi lido; do FAQ lemos tudo até a parte de IPC, o resto é detalhe de API.)

| Fato | Detalhe |
|---|---|
| O que foi provado | Correção funcional do C (o código faz **exatamente** o que a especificação diz), correção do binário (nas configurações que a suportam), **integridade, disponibilidade e confidencialidade** entre componentes, e inicialização correta |
| Ferramenta | Isabelle/HOL; prova desce até o **binário** (não é preciso confiar no compilador nas arquiteturas com verificação binária) |
| **Premissas declaradas** | ~340 linhas de assembly ARM; **hardware** correto e sem adulteração; gestão de cache/TLB; **código de boot** (~1 200 linhas fora); memória virtual (**não** provada a partir de primeiros princípios; "há que confiar em nós"); **DMA** (drivers de dispositivos com DMA têm de ser verificados); **canais laterais** (a prova de confidencialidade cobre canais de armazenamento no kernel, **não** canais de tempo) |
| "Quando usado corretamente" | As provas exigem **configuração correta**: p.ex. integridade vale se componentes isolados não recebem escrita um no outro; confidencialidade vale **entre domínios do escalonador**, não entre threads quaisquer. O capDL descreve **estaticamente** a configuração de capabilities e um inicializador a aplica no boot |
| Testes continuam | Mesmo com provas, mantêm testes de desempenho e funcionais (para premissas, configurações não verificadas) |
| **O que está provado em cada plataforma (FAQ + página de configurações)** | **AArch32 (`ARM`)**: o conjunto completo (C, binário, integridade e disponibilidade, confidencialidade, inicializador capDL). **AArch64** e **RISC-V 64**: correção funcional do C + integridade/disponibilidade + confidencialidade. **x86-64 (`X64`, plataforma PC99)**: **só correção funcional do C, sem caminho rápido e sem modo hipervisor/VT-x**; nenhuma prova de integridade ou confidencialidade listada. Modo hipervisor ARM (`ARM_HYP`): só C. Prova de multicore e do modo de tempo real (MCS): **em andamento** |
| Discrepância entre as páginas | O FAQ diz que RISC-V 64 tem prova até o **binário**; a página de configurações lista para RISC-V 64 só C + segurança (sem "binary correctness"). **Não resolvemos** qual está atualizada |
| **Fora de toda configuração verificada** | Tradução de endereço de dispositivos (**IOMMU/System MMU**), interfaces de depuração e a **partida (boot)**. O FAQ: a prova assume **DMA desligado**; configurações com VT-d/SMMU existem, mas **não verificadas** |
| Tamanho | Núcleo verificado: ~10 000 linhas (RISC-V 64, abr/2025), 12 100 (AArch32), 16 000 (x64); imagem do kernel de ~66 KiB (RISC-V) a ~162 KiB (AArch64). Afirmação do **próprio projeto** de ser o microkernel mais rápido em IPC "por fator de 2 a 10" (**não verificada por nós**) |
| Manutenção | As provas são **atualizadas a cada pull request** aceito (não é fotografia de uma versão) |
| Cobertura da prova | Todo código do kernel (na configuração) tem **prova**, ou **premissa explícita** (interface de máquina e código de boot), ou **nunca é chamado**: se faltar algo, a prova falha |
| Rodar Linux | Possível **dentro de uma VM** sobre o seL4 (Arm e x86 com VT-x, EPT e HPET com MSI); o FAQ avisa que construir um sistema do zero num microkernel exige drivers, sistema de arquivos e rede e "**há muito mais trabalho de infraestrutura do que numa distribuição Linux**" |
| Resposta direta do FAQ | "Se eu rodo seL4, meu sistema é seguro? **Não automaticamente.** Um kernel, verificado ou não, não torna o sistema seguro" |
| Integridade e código legado | Com a propriedade de integridade, dá para rodar **grandes bases de código não confiáveis** e ainda ter provas sobre o sistema, **se configurado corretamente**: o exemplo é um *bug* no driver de áudio não afetar os componentes críticos |

**Lição para o AEGIS (nossa):**
1. Somos **Linux**: **não há prova** de nada disso. O que podemos copiar é o **método de honestidade**: uma **lista pública e exaustiva de premissas** ("o que nossa promessa assume") ao lado de cada afirmação de segurança. Proposta P-1.
2. A parte difícil que o seL4 admite é **configurar corretamente** (isolar não basta). O nosso `aegisd` + manifesto é esse papel; vale testar **configurações erradas** como teste de segurança (ST-DEP).
3. DMA e canais de tempo ficam **fora** em seL4 e **fora** em nós; dizer isso aos usuários.
4. "Infalível não existe" (que já dissemos) tem agora fonte: até o kernel mais verificado do mundo declara premissas.
5. **A prova não chega ao nosso alvo.** O AEGIS é **x86-64 primeiro** (ADR 010). No x86-64 o seL4 só tem a prova funcional do C: **sem prova de segurança e sem modo hipervisor verificado**. Usar seL4 como base **não nos daria** "provado seguro" no PC do desenvolvedor, e o FAQ confirma o custo de infraestrutura contra uma distribuição Linux. Isso **reforça a decisão de partir do Linux** e **proíbe** associar o nome seL4 a qualquer promessa nossa.
6. **A afirmação de segurança é por configuração.** O seL4 não diz "o seL4 é seguro", diz "**esta configuração** (arquitetura, plataforma, opções) tem **estas propriedades**". Para o AEGIS, o análogo é afirmar por **combinação de hardware, kernel e perfil** (liga à matriz de hardware R-X-03). **Refinamento de R-X-06 aplicado em 2026-12-20:** a lista de premissas também diz **para qual configuração** a afirmação vale.
7. **Lacuna encontrada no nosso modelo de ameaças.** O seL4 e o Qubes tratam **DMA e dispositivos** (Thunderbolt, USB, placas) como premissa ou como VM isolada; o nosso [modelo de ameaças](07-modelo-de-ameacas-v1.md) **não tem nenhuma ameaça** de periférico malicioso com o computador **ligado** (só T-13, dispositivo roubado **desligado**). **T-28** e **R-C0-18** foram **aprovados** e incorporados em 2026-12-20.
8. **Modelo de longo prazo, não do plano atual:** "núcleo pequeno verificado + código legado não confiável isolado" é o desenho do seL4 com Linux em VM. Fica registrado como **opção de pesquisa para F8/F9**, não é compromisso (no x86-64 o modo hipervisor **não** é verificado).

## 4. Qubes OS — nível A

**Fontes:** "Introduction", "Architecture", "Security design goals" e "System requirements" (documentação 4.3.2).

| Fato | Detalhe |
|---|---|
| Modelo | **Segurança por compartimentalização**: cada domínio é uma **VM** sob Xen; "o objetivo é que, comprometido um domínio, os outros fiquem seguros" |
| **Declaração que importa** | "O Qubes **não tenta** isolar aplicações **dentro do mesmo domínio**": um navegador com falha ali é comprometido "tão facilmente quanto numa distro comum" |
| Premissa | "Todo software tem bugs; projetamos supondo que **serão explorados**" |
| Peças | Rede em VM sem privilégio (IOMMU) e USB em VM sem privilégio (**recurso experimental**, segundo a página); **sem código de rede no dom0**; **Templates** (raiz compartilhada); **disposables** (VMs que se destroem); **Split GPG** (chave privada fica fora da VM que a usa); GUI com borda colorida inforjável; Anti Evil Maid (precisa de TPM) |
| Requisitos | Mínimo: x86-64 com VT-x/EPT e **VT-d/IOMMU**, **6 GB** de RAM, **32 GB** de disco. Recomendado: **16 GB**, 128 GB, SSD; AMD **não recomendado** em clientes (microcódigo só por firmware) |

**Lição para o AEGIS (nossa):**
1. A dor do desenvolvedor (pacote malicioso lendo `~/.ssh` **dentro** do mesmo ambiente) é **exatamente** o que o Qubes diz **não** cobrir dentro do domínio. O AEGIS atua **dentro** do compartimento, por processo e por projeto: é **complementar**, não concorrente. Para o desenvolvedor, criar um qube por projeto é atrito (inferência nossa; **não** medimos).
2. **Split GPG** é o padrão de D04/R-C1-04 (segredo fora de quem usa, capability de uso). Confirma o desenho com 10+ anos de prática em outro sistema.
3. **Disposables** = D16. Template = D08 em outro formato.
4. O custo de hardware (6 GB, VT-d, Intel) mostra por que **não** vamos pôr tudo em VM: microVM **só para código não confiável** (R-C1-06). Hipótese de piso do AEGIS: hardware comum; a validar na F1.

## 5. gVisor — nível A

**Fontes:** "Introduction to gVisor security", "Security Model", "Performance Guide", "Applications (compatibilidade)" em gvisor.dev. (A página de desempenho foi lida em parte; gráficos não têm números no texto.)

| Fato | Detalhe |
|---|---|
| O que é | **Kernel de aplicação em espaço de usuário** (o "Sentry", em **Go**, memória segura) que **reimplementa** a API de chamadas do Linux; **nunca repassa** uma chamada ao host. seccomp/namespaces só como **segunda camada** |
| Crítica explícita ao "só filtros" | Com seccomp, Landlock, namespaces etc. a carga fica "**a uma chamada de sistema** de comprometer o host"; filtros são difíceis para `ioctl` e `io_uring`; configuração genérica expõe quase toda a superfície |
| Contra VM | VM é "padrão ouro" de isolamento mas custa recursos (pré-alocar, bootar outro kernel). gVisor pode usar KVM ou funcionar sem virtualização |
| Custos | "Estruturais" (camada extra, Go) e "de implementação" (rede menos eficiente, etc.). **Sem custo** em acesso à memória e em CPU puro (execução nativa). Chamadas de sistema, rede e arquivos custam mais |
| Compatibilidade | **Subconjunto** das chamadas; `io_uring` desligado por padrão; **sem** montar dispositivos de bloco (ext4...); `iptables` parcial; **sem KVM dentro**; limites de recursos **não** impostos entre processos dentro do sandbox; GPUs NVIDIA e TPU suportadas. Regressões contra runtimes de Python, Java, Node, PHP, Go |
| Uso declarado | Cloud Run (Google) e App Platform (DigitalOcean), segundo a documentação deles |
| Limites declarados | Não cobre **canais laterais de hardware**; "um sandbox **não substitui** arquitetura segura"; pouco benefício para um banco de dados confiável (dados já estão dentro) |

**Lição para o AEGIS (nossa):**
1. A crítica do gVisor aos filtros do kernel **vale para o nosso tier 1** (Landlock/seccomp): é bom **contra o comportamento normal** de malware de pacote, **não** contra exploração de falha do kernel. Isso sustenta nossa regra de microVM para código não confiável (R-C1-06) e a **separação em dois níveis** do relatório 02.
2. gVisor é um **terceiro nível possível**, intermediário (sem VM completa, sem expor o kernel). Mas ferramentas de desenvolvimento pedem exatamente o que ele **não** suporta bem (KVM, `iptables`, `io_uring`, montar dispositivos). Vale um **teste de compatibilidade** da nossa suíte de ferramentas contra ele na F1. Proposta P-4.
3. "Sandbox não substitui arquitetura segura": reforça que o que vale é o **conjunto** (manifesto, segredos fora, rede, registro).

**Limites:** sem números de desempenho (só gráficos), então **não** citamos percentuais.

## 6. Nix e NixOS — nível A

**Fontes:** manual do Nix 2.36.1 (introdução, "Nix Store", "Content-Addressing Store Objects") e a página de reprodutibilidade do NixOS.

| Fato | Detalhe |
|---|---|
| Modelo | Gerenciador "puramente funcional": pacote é resultado de função sem efeito colateral e **nunca muda depois de construído**; fica em `/nix/store/<hash>-nome` |
| O hash | Identifica o **grafo de dependências de construção** (endereçamento por **entrada**). Objetos também podem ser **endereçados por conteúdo** (hash do conteúdo e das referências) |
| Efeitos | Várias versões lado a lado; atualização e desinstalação **não quebram** outros pacotes; **atualização atômica e rollback**; coleta de lixo; multiusuário em que "um usuário **não** pode injetar um cavalo de Troia num pacote usado por outro" |
| Dependências completas | Como não há `/usr/bin` global, esquecer uma dependência faz a **construção falhar** na máquina de quem constrói |
| Reprodutibilidade | A página do NixOS diz: derivação determinística + sandbox é "excelente ponto de partida, mas **não é suficiente**": ainda vazam datas e outros não determinismos; acompanham por relatórios das ISOs mínima e gráfica (**sem percentual no texto que lemos**) |
| "Build trace" | O registro de "o que foi construído e o que produziu" é **experimental** no manual atual |

**Lição para o AEGIS (nossa):**
1. D08 (ambiente exato por projeto) e R-C2-07 são **a ideia do Nix**: a base está provada em escala. Não faz sentido reinventá-la; a decisão da F1 é **usar Nix/Guix como ferramenta** ou só aprender dele (já listado no relatório 03).
2. **Cuidado com "mesmo hash":** em R-C2-07 ("dois PCs obtêm o mesmo hash") precisamos escolher entre hash de **entrada** (mesma receita) e de **conteúdo** (mesmos bits). O primeiro **não** prova que o resultado é o mesmo; o segundo exige reprodutibilidade de fato. Proposta P-7.
3. "Reprodutível" é **esforço contínuo**, não propriedade que se declara (a própria página diz).
4. Não depender do "build trace" (experimental) para o registro de proveniência.

## 7. SOs imutáveis: OSTree, bootc, Fedora Atomic, dm-verity — nível A

**Fontes:** introdução do OSTree, página do bootc, guia do Fedora Atomic Desktops, documentação do kernel sobre dm-verity (7.4-rc7). A página `systemd-sysext` **não carregou** (erro 503 do servidor; não lida).

| Fato | Detalhe |
|---|---|
| OSTree | "Git para binários de SO": armazém endereçado por conteúdo com ramos; **atualização atômica de árvores completas**; **não é gerenciador de pacotes**. Só **duas** áreas graváveis persistem entre atualizações: `/etc` e `/var`. Funciona sobre qualquer sistema de arquivos com hard links; aproveita recursos do btrfs |
| bootc | SO atualizado **de forma transacional por imagens OCI**; kernel dentro da imagem; o usuário **não** roda dentro de contêiner (systemd é o PID 1). CLI e API "estáveis"; backend padrão = OSTree; há backend **composefs**, **exigido para imagens "seladas"** |
| Fedora Atomic | Raiz **somente leitura**: "toda instalação é idêntica às outras da mesma versão"; se apresenta como plataforma para desenvolvedores e fluxos com contêiner |
| **dm-verity** | Alvo do device-mapper, **somente leitura**, checa integridade por **árvore de hashes**. O resumo da raiz "**deve ser confiável: não há outra autenticidade além desse ponto**". Opções diante de corrupção: `ignore_corruption` (só registra), `restart_on_corruption`, `panic_on_corruption`; correção de erro (FEC). Formato 1 para dispositivos novos |

**Lição para o AEGIS (nossa):**
1. **Entrega atômica de árvore inteira + raiz somente leitura** é pronta e madura (a Sprint 0 usou bootc/rpm-ostree e foi descartada por **derivar de distro**, não por falha técnica; ver [relatório 03](03-sistemas-imutaveis-e-build.md)). Não é aqui que está o risco.
2. **O ponto frágil do dm-verity é de onde vem o resumo da raiz.** O texto do kernel diz que ele precisa ser confiável por fora: no AEGIS isso é o boot assinado/medido (R-C0-02). Teste: **trocar o resumo de raiz** deve impedir o boot.
3. A política padrão **não** pode ser `ignore_corruption` (só registra). Proposta P-6.
4. **Dois diretórios graváveis** (`/etc`, `/var`) é bom modelo mental para "o que persiste"; nosso dado mutável é a cápsula do projeto e o `~`: onde mora a autoridade ambiente que o C1 retira.
5. Pergunta aberta: imagens **seladas** com composefs vs dm-verity direto. **Não lemos** o suficiente para escolher.

## Comparativo

| Sistema | Unidade de isolamento | De onde vem a autoridade | Sobrevive a quê? | O que levamos | O que **não** levamos |
|---|---|---|---|---|---|
| Capsicum | Processo (modo de capability) | Descritores com direitos | Falha de aplicativo | Modelo, `ENOTCAPABLE`, auxiliar de serviços | Exigir adaptar o programa |
| Fuchsia | Componente | Handles com direitos, roteados por manifesto | Falha de aplicativo | Manifesto, **atenuação ao delegar** | Sistema só de componentes novos |
| seL4 | Domínios do kernel | Capabilities, configuração estática (capDL) | Falha do **resto** do sistema, com premissas | **Lista pública de premissas** | A prova (não temos) |
| Qubes | VM por domínio | Fronteira de VM | Compromisso de um domínio | Split GPG, disposables, rede isolada | VM para tudo (custo, atrito) |
| gVisor | Sandbox com kernel em userspace | Reimplementação do Linux | Falha do kernel do host (em parte) | Crítica a "só filtros"; candidato a nível intermediário | Compatibilidade limitada com ferramentas de dev |
| Nix | Store imutável | Hash do grafo de construção | Quebra por dependência; rollback | Ambiente exato por projeto | Linguagem como obrigação para o usuário |
| OSTree/bootc/dm-verity | Imagem do SO | Raiz verificada | Adulteração da raiz (se o resumo é confiável) | Atualização atômica, raiz verificada | `ignore_corruption` como padrão |

## Correção em documento anterior

O [relatório 03](03-sistemas-imutaveis-e-build.md) dizia que o store do Nix é "endereçado por conteúdo". O manual diz que o **padrão** é endereçamento por **entrada** (hash do grafo de construção); o endereçamento por conteúdo é uma **alternativa** (e o "build trace" é experimental). Corrigido no 03; R-C2-07 passou a depender de R-C2-08 (proposta P-7, aprovada).

## O que isto diz sobre "o novo é a integração"

- **Cada peça de base existe**: capabilities por processo (Capsicum), manifesto declarativo (Fuchsia), ambiente exato (Nix), raiz imutável (OSTree/dm-verity), VM descartável e segredo separado (Qubes), sandbox intermediário (gVisor).
- **O que nenhum entrega junto**, segundo o que lemos: confinamento **por projeto** de processos **comuns** (npm, cargo, pip) sem adaptá-los, **no Linux**, com segredo injetado só na saída, desfazer o projeto inteiro e agente como principal. Esta frase é **hipótese forte, não conclusão**: só foi testada contra **sete** sistemas; o relatório "o que já existe" precisa varrer mais (Flatpak, Bubblewrap, Firejail, Dev Containers e Codespaces, entre outros, **todos fora deste relatório**).

## Propostas (**aprovadas em 2026-12-20** e incorporadas ao [catálogo 08](08-requisitos.md))

| # | Proposta | Origem | Virou |
|---|---|---|---|
| P-1 | Cada afirmação de segurança publicada vem com a **lista de premissas** (o que ela assume: hardware, kernel, firmware, DMA, canais de tempo), como no seL4 | seL4 | R-X-06 |
| P-2 | Negação por política é **distinguível** de falha comum (código de erro/rastro próprio) e há **modo de depuração** que mostra a causa | Capsicum | R-C1-14 |
| P-3 | Delegação **nunca amplia**: o fork de agente ou de processo tem capabilities **⊆** as do pai; testada e provada no modelo TLA+ | Fuchsia | R-C1-15 |
| P-4 | Spike na F1: comparar **Landlock/seccomp**, **gVisor** e **Firecracker** com a nossa suíte de ferramentas (compilar, testar, `docker`/`KVM`, `io_uring`) para definir se existe um nível intermediário | gVisor | R-C1-16 |
| P-5 | (Já coberto) Segredo fora de quem o usa: Split GPG confirma R-C1-04; sem nova exigência | Qubes | sem requisito novo (R-C1-04) |
| P-6 | Política de corrupção do dm-verity: **reiniciar/panic**, nunca só registrar; e teste "trocar o resumo da raiz impede o boot" | dm-verity | R-C0-17 |
| P-7 | Decidir entre hash de **entrada** e de **conteúdo** em R-C2-07 e não depender do "build trace" experimental | Nix | R-C2-08 |

## O que **não** foi lido

- **Fuchsia:** estágio de adoção e histórico de vulnerabilidades. **seL4:** o fim da página de provas e a parte de IPC do FAQ. **Qubes:** certificação de hardware e histórico de falhas do Xen. **gVisor:** números de desempenho (só gráficos), plataformas (Systrap, KVM). **Nix:** percentuais de reprodutibilidade das ISOs. **OSTree/bootc:** verificação de assinatura das imagens, composefs e imagens seladas. **Capsicum:** versão para Linux.
- **Outros sistemas de referência:** Genode, Android/ChromeOS, Bottlerocket, Talos, Kata, Guix e CHERI foram lidos no [relatório 10](10-mais-sistemas-de-referencia.md). **Flatcar e Cloud Hypervisor** foram lidos no [relatório 11](11-flatcar-e-cloud-hypervisor.md).
- Resultados de **desempenho de terceiros** não foram reproduzidos por nós; tudo é "segundo a fonte".

## Tarefas abertas

- [ ] Relatório "o que já existe" por função D01–D18 (inclui as ferramentas acima).
- [x] FAQ e configurações verificadas do seL4 lidos (ver seção 3).
- [ ] Verificação de assinatura do OSTree/bootc; composefs.
- [x] **T-28** (periférico malicioso com o computador ligado) e **R-C0-18** aprovados e incorporados.
- [x] Refinamento de R-X-06 (afirmação por configuração) aprovado e aplicado.
- [ ] Spike P-4 (F1) com métricas e a suíte de ferramentas.
- [ ] Revisão por pares dos 6 requisitos novos (aprovados pelo responsável, **ainda sem revisão externa**).
