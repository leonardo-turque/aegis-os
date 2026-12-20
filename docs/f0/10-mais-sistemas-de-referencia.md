# F0 · Relatório 10 — Mais sistemas de referência

> Estado: **rascunho 1**, 2026-12-20, com fontes primárias lidas ([fontes.md](fontes.md)); **propostas P-8 a P-15 aprovadas pelo responsável em 2026-12-20**. Níveis: **A** primária lida · **B** secundária · **C** conhecimento prévio sem fonte. Como no [relatório 09](09-sistemas-de-referencia.md), **fato da fonte** e **inferência nossa** ficam separados: a coluna "Lição" e as "Propostas" são **nossas**; as propostas foram depois **aprovadas** e viraram requisitos (ver "Propostas"). Não copiamos texto de terceiros; resumimos.

## Pergunta

O relatório 09 deixou sete sistemas de referência sem leitura: Genode, Android/ChromeOS (boot verificado), Bottlerocket/Flatcar/Talos, Kata, Cloud Hypervisor, Guix e CHERI. Este relatório lê **sete frentes** em fonte primária: Bottlerocket, Talos, Kata, Guix, Genode, CHERI e o boot verificado (Android e ChromeOS). **Flatcar e Cloud Hypervisor** foram lidos depois, no [relatório 11](11-flatcar-e-cloud-hypervisor.md).

O que muda no plano do AEGIS se levarmos a sério o que cada um **realmente** entrega e o que **admite não entregar**?

## Achado transversal (inferência nossa)

**Bottlerocket e Talos são sistemas para nós de servidor**, administrados por API, sem pessoa digitando. O endurecimento mais forte deles é **remover o shell e o SSH**. Isso **não se transfere** ao AEGIS: o desenvolvedor **precisa** de shell, compilador e gerenciador de pacotes. A nossa versão da mesma ideia é **confinar** o shell e as ferramentas (autoridade só por concessão), não removê-los. O que se transfere é o **resto**: raiz imutável e verificada, kernel endurecido por padrão, política de acesso que **de fato aplica**, atualização atômica A/B.

## 1. Bottlerocket (AWS) — nível A

**Fontes:** `SECURITY_FEATURES.md` (lido por inteiro) e `README.md` (lido nas partes de variantes, contêiner de controle e de administração; o resto, por varredura de palavras-chave).

| Fato | Detalhe |
|---|---|
| Metas (em ordem de prioridade) | 1) endurecer o SO contra ameaças **persistentes**; 2) reduzir o impacto de vulnerabilidades do SO; 3) proteger contêineres **uns dos outros** |
| Atualização | Dois conjuntos de partições com troca ativo/passivo; configuração por API declarativa; **variantes** isolam mudanças incompatíveis. A política de variantes diz que o momento certo para trocar a versão maior do kernel de uma variante "é **nunca**" (novas LTS entram em **novas** variantes) |
| Raiz | Somente leitura, **dm-verity**; o kernel está configurado para **reiniciar** ao detectar corrupção ("falhar fechado"). O próprio documento avisa que **é incompleto sem Secure Boot** (quem controla o bloco troca o resumo junto com o conteúdo) |
| `/etc` | `tmpfs` sem estado; configuração só por API ou por contêiner; áreas persistentes ficam em `/local` |
| Sem shell nem interpretadores | Nas versões de produção não há shell nem Python. O texto diz que isso também **força** escrever código novo em Rust ou Go |
| Compilação | PIE e *stack protector* fortes por padrão; `_FORTIFY_SOURCE=2`; RELRO completo; o documento admite que **variantes NVIDIA** trazem binários pré-compilados que podem não ter esses *flags* |
| SELinux | Ligado, em modo **enforcing**, política carregada no boot, **"não há como desligá-lo"**. Os objetivos da política hoje são só os da meta 1; as metas 2 e 3 são trabalho futuro |
| Lockdown do kernel | Modo `integrity` por padrão na maioria das variantes; nas variantes **NVIDIA** é `none` porque precisam carregar módulos sem assinatura |
| Secure Boot | Cadeia shim → grub → `grub.cfg` → kernel → raiz. Só vale em UEFI e **só se ligado no firmware**: BIOS legado e certas instâncias EC2 ficam sem |
| Acesso para depurar | Sem SSH no sistema. Há um **contêiner de controle** (API) e, ligado à parte, um **contêiner de administração com SSH**: o acesso é opcional, fica **fora** do SO e se troca por configuração |

**Lição para o AEGIS (nossa):**
1. A tabela de Secure Boot e o aviso sobre dm-verity **repetem** o que já exigimos (R-C0-02, R-C0-03, R-C0-17): dm-verity **sem** boot assinado e medido não basta. Confirma o desenho; não muda requisito.
2. **Enforcing sem opção de desligar** é uma decisão de produto que escolhemos copiar ou não. O Talos fez o contrário (ver seção 2). Ver Proposta P-9.
3. O **acesso de depuração como contêiner opcional, fora do SO** é um bom padrão para o nosso "modo de depuração" de R-C1-14: a capacidade de olhar por dentro é uma **concessão**, não uma porta sempre aberta.
4. A exceção NVIDIA (sem Lockdown, sem *flags*) é um **aviso**: a pressão de hardware proprietário **enfraquece** o endurecimento. A nossa matriz de hardware (R-X-03) deve **declarar** o custo de segurança de cada driver fora do padrão (liga a R-X-06).

## 2. Talos Linux (Sidero) — nível A

**Fontes:** documentação v1.14: filosofia, arquitetura, SELinux (experimental), *default hardening* e CIS, *security checklist* (todas lidas); página "What is Talos" e índice `llms.txt` (leitura parcial, só para achar as páginas).

| Fato | Detalhe |
|---|---|
| O que é | SO para **Kubernetes**, não para uso pessoal: "só existe um cluster". Gerenciado por **uma única API gRPC**; sem SSH, sem shell, sem utilitários GNU |
| "Não é baseado em X" | **Reescrita do espaço de usuário a partir do PID 1**: roda o kernel Linux, e o primeiro processo é o `machined` (código próprio em Go), **sem `systemd`**. Define-se como "segunda geração" dos SOs otimizados para contêiner (CoreOS, Flatcar, Rancher) |
| Raiz | SquashFS somente leitura em memória (imagem menor que **80 MB**, segundo o documento); camadas `tmpfs` para o que precisa ser escrito; `/var` persistente e "efêmero" (zerável) |
| Partições | EFI, BIOS, BOOT, META, STATE, EPHEMERAL; o STATE guarda configuração e identidade do nó |
| Assinatura | Imagens **assinadas**, entregues como arquivo único versionado |
| Endurecimento do kernel | Segue as recomendações do **KSPP**. Em tempo de compilação: assinatura de módulos **forçada**, `/dev/mem` desligado, `kexec_load()` desligado (só `kexec` assinado). Em tempo de boot: `slab_nomerge`, `pti=on`, `init_on_alloc=1`. Em tempo de execução (a partir da v1.12): *sysctls* contra exposição de ponteiros, `/proc` e BPF sem privilégio; `module.sig_enforce=1`; `proc_mem.force_override=never` |
| SELinux | Suporte **experimental** desde a 1.10; **ligado por padrão, em modo permissivo**. O próprio texto diz que o modo permissivo "**não oferece proteção extra**", só registra negações. Modo enforcing: opcional, testado só com o CNI que acompanha, extensões **não** o suportam |
| Segurança de identidade | "Não há senhas"; toda comunicação é cifrada e autenticada por chave; certificados de vida curta com rotação automática |
| Disco | O *checklist* descreve disco cifrado com TPM e Secure Boot + TPM como opções que o operador **liga**; não lemos a página de disco cifrado |
| Limite do próprio documento | A segurança **das cargas** (pods) cabe ao Kubernetes e ao operador: o *checklist* manda ligar *Pod Security*, políticas de rede, cifrar o arquivo de configuração das máquinas (que contém chaves de CA) |

**Lição para o AEGIS (nossa):**
1. **A lista de endurecimento do kernel é concreta e testável** (módulos assinados, sem `/dev/mem`, `kexec` só assinado, `slab_nomerge`, `init_on_alloc`, restrição de escrita em `/proc/PID/mem`). A nossa ameaça T-04 ("dependência escala privilégio no kernel") cita "kernel endurecido", mas **nenhum requisito diz o que isso significa**. É uma lacuna nossa. Ver Proposta P-8.
2. **Permissivo por padrão é sinal de alerta.** Em 2026 o Talos ainda entrega o SELinux só registrando. Isso mostra que ligar a política e **aplicá-la** são etapas separadas, e a segunda é a cara. Ver Proposta P-9.
3. O Talos prova que é possível **reescrever o espaço de usuário sobre o kernel Linux** com um binário próprio em PID 1 e uma só API. O custo: **abrir mão de tudo que é GNU/systemd**, o que para servidor é aceitável e para **desenvolvedor** não é. Fica a pergunta de F1 (não decidida aqui): quanto do espaço de usuário do AEGIS é "nosso" e quanto é reuso (systemd, GNU)? Este relatório **não** a responde.
4. A **API única** com certificados de vida curta, sem senhas, é um modelo para o canal do `aegisd` e para a identidade de máquina; liga a R-C0-09 e à rotação de R-C0-16.

## 3. Kata Containers — nível A

**Fontes:** modelo de ameaças do projeto (lido por inteiro) e documento de arquitetura (lido em parte: *shim v2*, ciclo de vida, ambientes; o restante, por varredura).

| Fato | Detalhe |
|---|---|
| Objetivo | Evitar que carga ou usuário **não confiável** de um contêiner controle, obtenha informação de ou adultere a **infraestrutura do host**. O foco é a **camada extra** (a VM), "não a segurança tradicional de contêiner" |
| Modelo | Uma **microVM leve por pod**, com kernel de convidado próprio; o *runtime* é compatível com `containerd` (shim v2); um **agente** dentro da VM cria os contêineres |
| Dispositivos que a VM precisa | Armazenamento (`virtio-blk` ou `virtio-fs`), rede (`virtio-net` com TAP), **controle por `virtio-vsock`**, repasse de dispositivo por **VFIO**, e **ACPI** para hotplug |
| Ameaça do hospedeiro | Todas as VMs **compartilham o kernel do host**: falha no kernel, no KVM ou no VMM, isolamento mal configurado, SO convidado malicioso e esgotamento de recursos aparecem como ameaças |
| *Backends* dos dispositivos | Podem rodar no VMM (espaço de usuário), em `vhost-user` ou **no kernel do host** (`vhost`). O documento diz que *vhost* no kernel é "visto como **maior risco**": um exploit já estaria rodando em espaço de kernel. `virtio-vsock` no QEMU roda **no kernel**; em Firecracker, Cloud Hypervisor e Dragonball é um **socket Unix** no espaço de usuário |
| Capacidades por VMM | **VFIO** e **hotplug**: QEMU e Cloud Hypervisor sim, **Firecracker não**. `virtio-fs` existe em QEMU e Cloud Hypervisor |
| Riscos de VFIO listados | Falha de isolamento do dispositivo, **ataques de DMA**, vulnerabilidades de firmware do dispositivo, esgotamento de recursos, escalada de privilégio, erro de configuração, canais laterais |
| `virtiofsd` | O próprio projeto citado exige rodar como root, entrar em um novo espaço de nomes de arquivos com o diretório compartilhado como raiz e se autolimitar com `seccomp` |

**Lição para o AEGIS (nossa):**
1. A **superfície da microVM é a lista de dispositivos virtuais**, e cada um tem um *backend* com risco diferente. O modelo de ameaças do Kata é um **gabarito** para o nosso, que hoje só diz "microVM para código não confiável" (T-04). Ver Proposta P-10.
2. **VFIO e DMA** aparecem como risco **da própria VM**; combinam com a nossa T-28 e com R-C0-18 ("microVM não recebe dispositivo por passthrough por padrão"): a fonte **sustenta** essa escolha.
3. A escolha de VMM pesa por **capacidade e superfície**: Firecracker **não** tem VFIO nem hotplug, e o documento não lista `virtio-fs` para ele (o que reduz a superfície, e também as ferramentas que rodam dentro). O spike R-C1-16 (F1) deve medir esse equilíbrio com as nossas ferramentas, não só com benchmarks do fornecedor.
4. O **canal de controle por vsock em socket Unix no espaço de usuário** é preferível a vsock no kernel (segundo o raciocínio do próprio documento).

## 4. Guix (GNU) — nível A

**Fontes:** manual (seção "Features", lida; "guix challenge", lida na parte inicial) e o post "Full-Source Bootstrap" (abril de 2023, lido quase por inteiro). O post é de **2023**: o estado atual do bootstrap não foi verificado.

| Fato | Detalhe |
|---|---|
| Armazém | Cada pacote vive em `/gnu/store/<hash>-nome-versão`; o nome contém o **hash de todas as entradas** da construção (compilador, bibliotecas, scripts). Perfis por usuário apontam para o que ele instalou; versões diferentes **coexistem** |
| Transações | Cada operação de pacote é uma transação: ou conclui, ou **nada acontece** (queda de energia incluída); **qualquer** transação pode ser revertida; a configuração global do sistema também tem atualização transacional e reversão |
| Reprodutibilidade | Os ambientes de construção são isolados, então uma construção "provavelmente" gera arquivos **idênticos bit a bit** em máquinas diferentes. A palavra do manual é "provavelmente" |
| Não precisa confiar no servidor | Como as construções são (quase sempre) determinísticas, o usuário pode **forçar construção local** e **desafiar** o servidor |
| `guix challenge` | Compara a saída de **várias construções independentes** do mesmo item e lista **quais arquivos diferem**; diferença significa servidor corrompido ou malicioso, **ou** construção não determinística |
| *Full-Source Bootstrap* | O grafo de pacotes (mais de **22 000 nós**) parte de um programa de **357 bytes** (`hex0`), sem binários de compilador pré-prontos. Ataca o problema do "confiar na confiança" (*trusting trust*) na raiz da cadeia de construção: os autores tratam esse ataque como sintoma de um bootstrap incompleto |
| Limites declarados | Ainda há um *driver* de **25 MiB** (Guile estático); o bootstrap completo é só para **x86-64 e i686** (ARM e RISC-V ficam para depois); o post lamenta que GCC (4.8) e glibc (2.28) passaram a exigir C++ e Python para compilar, o que **quebra** laços de bootstrap |

**Lição para o AEGIS (nossa):**
1. **`guix challenge` é o desenho do nosso R-C0-01** ("duas construções independentes produzem hash idêntico") **transformado em ferramenta que qualquer pessoa roda**. A diferença: R-C0-01 é um teste **nosso**; o comando público é **auditoria de terceiros**. Ver Proposta P-11.
2. **Bootstrap completo desde sementes** é uma conquista real, mas **x86-64 apenas** e com um *driver* grande. Não entra como compromisso do AEGIS; fica registrado como **opção de pesquisa para F8/F9** (liga a T-22).
3. A palavra "provavelmente" do manual é uma **calibração**: o nosso R-C0-01 deve declarar que a promessa vale **por configuração** (R-X-06) e medir quantos pacotes **não** são determinísticos.

## 5. Genode — nível A

**Fontes:** página "About Genode" (lida) e a seção "Capability-based security" do livro *Genode Foundations* (lida na primeira metade: espaços de capabilities, delegação, propriedade; a invocação e as plataformas ficaram para depois).

| Fato | Detalhe |
|---|---|
| O que é | Um **kit** para construir SOs especializados, com estrutura **recursiva**: cada programa roda em uma *sandbox* própria e recebe só os direitos e recursos de que precisa; um programa cria sub-*sandboxes* com **os próprios** recursos, formando hierarquias onde se aplica política em cada nível |
| Arquiteturas e kernels | x86 (32 e 64), ARM (32 e 64), RISC-V; kernels da família L4 (NOVA, **seL4**, Fiasco.OC e outros), **Linux** e um kernel próprio |
| Capability | É um *token* que se refere a um **objeto RPC**; não se cria "do nada" (ao contrário de um ponteiro); cada domínio de proteção tem um **espaço de capabilities** local |
| Delegação | Só o **kernel** faz; quem delega **não perde** autoridade (compartilha); a capability é "o próprio direito de acesso": **não há noção separada de direitos** associados |
| Propriedade e revogação | O **dono** do objeto RPC o retém; só o dono pode destruí-lo; ao destruir, o kernel **remove todas as referências de todos os espaços de capabilities**, tornando o objeto inacessível a todos |
| Aviso do texto | Nem todo kernel satisfaz os requisitos do modelo: para avaliar a segurança de um sistema Genode é preciso considerar a **implementação da plataforma** |

**Lição para o AEGIS (nossa):**
1. O Genode confirma o **contraste com Fuchsia** (relatório 09): lá os *handles* têm **direitos** que se atenuam ao duplicar; aqui a capability **é** o direito e não se atenua. O AEGIS precisa de **atenuação** (R-C1-15), então o modelo do Fuchsia é o mais próximo.
2. **Revogação transitiva**: destruir o objeto remove o acesso de **todos** os que receberam a capability adiante. O nosso R-C1-03 diz "revogável imediatamente", mas **não diz** se vale para o que já foi delegado a processos filhos ou agentes. Ver Proposta P-15.
3. O Genode **também** roda sobre Linux como base. Isso reforça que a camada "capabilities sobre Linux" é um desenho conhecido, com a ressalva do próprio texto: a segurança depende da **plataforma de base**.

## 6. CHERI — nível A (fonte do projeto); prontidão comercial **não verificada**

**Fontes:** página do projeto no Cambridge CTSRD (lida). O relatório técnico UCAM-CL-TR-987 (especificação do conjunto de instruções, versão 9, 2023) foi **baixado**, mas **não lido** além da capa e da licença.

| Fato | Detalhe |
|---|---|
| O que é | Extensão **de hardware** do conjunto de instruções: **capabilities arquiteturais** no lugar de endereços inteiros, para **proteção de memória de granularidade fina** e **compartimentalização de software em escala** |
| Híbrida | Convive com MMU e memória virtual, e com pilhas de software em C/C++ convencionais, com adaptação; trabalho recente mostra uso sob Java, JavaScript e Rust |
| ISAs | Extensões para **MIPS 64**, **RISC-V 32 e 64** e **Armv8-A 64** (placa experimental **Morello**, da Arm). **Não há** menção a x86-64 |
| Apoio | DARPA, UKRI, DSIT e outros desde 2010; o texto diz que há projetos para **levar CHERI-RISC-V ao mercado** (não afirma produtos à venda) |
| Software | CheriBSD, **CHERI-seL4**, compiladores LLVM, versões de WebKit e outros |

**Lição para o AEGIS (nossa):**
1. **Não se aplica ao nosso primeiro hardware** (x86-64) e a página não mostra processador CHERI de uso geral à venda; é **pesquisa a observar**, não requisito. Por isso a prontidão comercial fica **não verificada**.
2. Vale como **argumento de longo prazo** para o pilar 1: a mesma ideia (sem autoridade ambiente) implementada **no hardware**. Fica como opção de F9.
3. **Nenhuma conclusão sobre desempenho ou custo** é tirada aqui, porque o relatório técnico não foi lido.

## 7. Boot verificado do Android e do ChromeOS — nível A

**Fontes:** página "Verified Boot" do AOSP (atualizada em 30/09/2026) e documento de projeto "Verified Boot" do Chromium OS (**documento histórico de projeto**; lido até a seção de atualizações e notas; a seção de gestão de chaves **não** foi lida).

| Fato | Detalhe |
|---|---|
| Android | Cadeia de confiança da raiz **protegida por hardware** até o bootloader, a partição de boot e as partições verificadas (`system`, `vendor`, `oem` opcional). Cada etapa verifica a seguinte. Tem **proteção contra rollback** (só atualiza para versões novas). O Android 4.4 trouxe dm-verity; o **7.0** passou a **impor** (em vez de só avisar); o 8.0 trouxe o **AVB** com formato padronizado e rollback |
| Estado de integridade | O Android pode **comunicar ao usuário** o estado de integridade do aparelho |
| ChromeOS: objetivo | Deter o **atacante oportunista** (por vetor remoto, como navegador, ou local, como pendrive de boot), **não** todo ataque. "Nenhum sistema é impermeável" |
| ChromeOS: recuperação | Se a verificação falha, inicia-se a **recuperação** do firmware ou o usuário pode **autorizar** seguir (útil em instalação de desenvolvimento). O documento diz: **não há dependência de atestado remoto ou autorização externa; "o usuário será sempre dono do computador"** |
| ChromeOS: método | Firmware de leitura somente com chave pública fixa; o firmware de escrita guarda uma subchave e uma lista de resumos (kernel, initrd, MBR); a raiz é verificada **sob demanda** por um bloco transparente (dm-verity), com árvore de resumos e **um resumo final** que precisa vir de local confiável |
| Pontos fracos declarados | (1) **Dados graváveis** (estado persistente) podem levar código verificado a "tomar a curva errada"; há um documento separado sobre endurecer contra **dados persistentes maliciosos**. (2) Os resumos podem sofrer **repetição** (*replay*): o firmware não garante relógio confiável, e a proteção contra rollback "não é trivial", com uma solução possível por *tickstamp* de TPM que **não estava planejada** |
| Integração com TPM | O documento prevê usar PCRs para proteger a chave do disco: ela só é liberada se o boot não foi modificado |

**Lição para o AEGIS (nossa):**
1. O nosso R-C0-06 diz "versão menor ou igual é recusada", mas **não diz onde o contador mora**. A fonte mostra que sem âncora de hardware um atacante com acesso ao disco repõe imagem e resumos antigos. Ver Proposta P-13.
2. **O estado gravável é a porta que sobra** num sistema com raiz verificada. Nossos requisitos protegem a raiz (R-C0-03, R-C0-17), mas nada diz que o **código verificado** trata os dados graváveis como **hostis**. Ver Proposta P-14.
3. "**O usuário é dono do computador**" é o princípio certo para um SO de desenvolvedor: recuperação e **chaves próprias** sem permissão externa, **sem** depender de atestado remoto. Hoje o catálogo não diz isso. Ver Proposta P-12.
4. A frase "foco no atacante oportunista" é um bom **modelo de honestidade** para as nossas afirmações (R-X-06): declarar qual atacante a medida detém.

## Comparativo

| Sistema | Unidade de isolamento | O que entrega bem | Preço ou limite declarado | O que levamos | O que **não** levamos |
|---|---|---|---|---|---|
| Bottlerocket | Nó (SO imutável) + contêiner | Raiz verificada, SELinux **enforcing** sem desligar, boot assinado | Só vale com Secure Boot; exceção NVIDIA; sem shell | Enforcing; depuração como contêiner opcional | Remover o shell |
| Talos | Nó (SO imutável, API única) | Kernel endurecido por KSPP, sem senhas, imagem pequena | SELinux **permissivo** por padrão; só serve Kubernetes | Lista de endurecimento do kernel; API única | Reescrever todo o espaço de usuário sem GNU |
| Kata | microVM por pod | Segunda camada de isolamento; modelo de ameaças por dispositivo | Kernel do host compartilhado; VFIO e DMA; `vhost` no kernel é maior risco | Gabarito de dispositivos e *backends* | Mirar em orquestrador de nuvem |
| Guix | Armazém imutável | Transações, reversão, `challenge`, bootstrap desde 357 bytes | "Provavelmente" bit a bit; bootstrap só x86-64; *driver* de 25 MiB | **Ferramenta pública** de desafio de reprodutibilidade | Linguagem Scheme; bootstrap completo agora |
| Genode | Domínio de proteção | Capabilities + hierarquia de *sandboxes*; revogação por destruição do objeto | Sem direitos separados; segurança depende da plataforma | **Revogação transitiva** | Reescrever o SO |
| CHERI | Hardware (capabilities) | Memória e compartimentalização finas | Sem x86-64; sem produto geral à vista | Ideia de longo prazo (F9) | Qualquer dependência agora |
| Android/ChromeOS | Cadeia de boot | Rollback (Android); recuperação sem atestado remoto (ChromeOS) | Dados graváveis; replay de resumos | Dono do computador; rollback ancorado; estado hostil | Raiz de confiança controlada pelo fabricante |

## O que isto diz sobre "o novo é a integração"

- Os **dois** sistemas de nó (Bottlerocket e Talos) entregam raiz imutável, boot assinado e kernel endurecido **para servidores sem humano**. Nenhum deles tem o **projeto**, o **agente** ou o **segredo injetado só na saída** como unidade de proteção, e nenhum serve a quem **precisa de um shell**.
- O Kata dá a microVM como camada extra, mas **para orquestradores de nuvem**, não para o `cargo build` de um desenvolvedor.
- O Guix chega perto do "ambiente exato por projeto" e do "desfazer", mas **sem confinamento** de processos comuns.
- Frase de trabalho, **hipótese nossa** a testar no relatório "o que já existe" (D01–D18): "cada peça de base existe; o novo é juntá-las **para desenvolvedor**, no Linux, com agente como principal".

## Propostas (**aprovadas em 2026-12-20** e incorporadas ao [catálogo 08](08-requisitos.md))

| # | Proposta | Origem | Mapeia para | Virou |
|---|---|---|---|---|
| P-8 | Há uma **linha de base de endurecimento do kernel** versionada e **testada na imagem**: módulos só assinados, sem `/dev/mem`, `kexec` só assinado, `slab_nomerge`, `init_on_alloc`, restrição de escrita em `/proc/PID/mem`, Lockdown em `integrity`; relaxar qualquer item exige build de desenvolvimento assinado à parte | Talos, Bottlerocket | T-04, T-12; ST-BOOT; F2; P1 | R-C0-20 |
| P-9 | O confinamento do sistema (LSM) vai **em modo que aplica (enforcing)** em toda imagem de release; o modo permissivo só existe em build de desenvolvimento, **visível ao usuário** e registrado; um teste da imagem falha se a política só registra | Bottlerocket vs Talos | T-01, T-04; ST-BOOT + ST-DEP; F2; P0 | R-C1-17 |
| P-10 | Cada perfil de microVM **declara a lista de dispositivos virtuais** e o *backend* de cada um; *backend* no kernel do host (`vhost`) só com justificativa registrada; o canal de controle é um **socket no espaço de usuário**; sem VFIO por padrão (já em R-C0-18) | Kata | T-04, T-28; revisão + ST-DEP; F3; P1 | R-C1-18 |
| P-11 | Existe uma **ferramenta pública** que compara um artefato publicado com a **reconstrução local** e lista os arquivos que diferem; o relatório informa também **quantos pacotes não são determinísticos**. Bootstrap completo desde sementes fica como **pesquisa F8/F9** | Guix | T-22, T-25; ST-REP; F4; P1 | R-C0-21 |
| P-12 | **Recuperação offline e assinada**, que funciona sem rede e sem conta; o sistema **nunca** depende de atestado remoto ou de autorização externa para iniciar; o dono pode registrar **as próprias chaves** de assinatura | ChromeOS, Android | T-12; ST-BOOT; F2; P1 | R-C0-22 |
| P-13 | O **anti-rollback** (R-C0-06) é ancorado em **contador monotônico de hardware** (TPM ou equivalente); teste: restaurar o disco antigo com imagem **e** resumos antigos é recusado | ChromeOS, Android | T-15; ST-UPD; F2; P0 | refinamento de R-C0-06 |
| P-14 | O código verificado do boot e do atualizador trata o **estado gravável como hostil**: lê só campos validados; teste com **estado malformado** (fuzzing) não altera a decisão de boot nem de atualização | ChromeOS | T-12, T-15; ST-BOOT; F2; P1 | R-C0-23 |
| P-15 | A **revogação** de uma concessão (R-C1-03) é **transitiva**: o que ela já delegou a processos filhos e agentes **também** deixa de valer; testada | Genode | T-01, T-09, T-11; ST-DEP + ST-AGT; F3; P0 | refinamento de R-C1-03 |

## O que **não** foi lido

- **Flatcar** e **Cloud Hypervisor**: lidos depois, no [relatório 11](11-flatcar-e-cloud-hypervisor.md).
- **CHERI:** a especificação UCAM-CL-TR-987 (baixada, 20 mil linhas de texto) **não** foi lida; nenhum dado de desempenho. Não procuramos a situação comercial atual do Morello nem do CHERI-RISC-V.
- **Talos:** além das páginas listadas, não lemos a documentação de **disco cifrado**, **Secure Boot** nem **extensões de sistema**; o índice `llms.txt` foi usado só como mapa.
- **Kata:** arquitetura lida em parte; os documentos de **imagem e kernel do convidado** e o suporte a **computação confidencial** não foram lidos.
- **Genode:** a segunda metade da seção de capabilities (invocação, plataformas `base-hw` e NOVA) e o **histórico de vulnerabilidades** não foram lidos.
- **ChromeOS:** a seção de **gestão de chaves** e o documento "Hardening against malicious stateful data" não foram lidos (só o apontamento).
- **Android:** a página lida é uma **visão geral curta**; a especificação do AVB não foi lida.
- **Guix:** o post é de **2023**; o estado atual do bootstrap e a proporção real de pacotes determinísticos não foram verificados.
- Resultados de **desempenho** de terceiros não foram reproduzidos por nós; tudo é "segundo a fonte".

## Tarefas abertas

- [x] Propostas P-8 a P-15 aprovadas e incorporadas (seis requisitos novos e dois refinamentos).
- [ ] Relatório "o que já existe" por função D01–D18.
- [ ] Pergunta de F1: quanto do espaço de usuário é nosso e quanto é reuso (systemd, GNU), à luz do Talos.
- [ ] Ler o restante: Flatcar, Cloud Hypervisor, o documento sobre dados persistentes maliciosos do ChromeOS, a documentação de Secure Boot e disco do Talos.
- [ ] Revisão por pares deste relatório (**sem revisão externa**).
