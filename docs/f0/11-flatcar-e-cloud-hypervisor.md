# F0 · Relatório 11 — Flatcar e Cloud Hypervisor

> Estado: **rascunho 1**, 2026-12-20, com fontes primárias lidas ([fontes.md](fontes.md)); **propostas P-16 a P-22 aprovadas pelo responsável em 2026-12-20**. Níveis: **A** primária lida · **B** secundária · **C** conhecimento prévio sem fonte. Como nos relatórios [09](09-sistemas-de-referencia.md) e [10](10-mais-sistemas-de-referencia.md), **fato da fonte** e **inferência nossa** ficam separados: a coluna "Lição" e as "Propostas" são **nossas**; as propostas foram depois **aprovadas** e viraram requisitos (ver "Propostas"). Não copiamos texto de terceiros; resumimos.

## Pergunta

O relatório 10 deixou duas leituras pendentes: **Flatcar Container Linux** (SO imutável de contêiner, sucessor do CoreOS) e **Cloud Hypervisor** (monitor de máquinas virtuais em Rust, candidato a rodar as microVMs do AEGIS junto com o Firecracker). O que cada um **realmente** entrega, o que **admite** não entregar, e o que isso muda no plano?

## 1. Flatcar Container Linux — nível A

**Fontes (documentação oficial, texto em Markdown do repositório do site):** guia de endurecimento, SELinux, mecanismos de segurança da cadeia de suprimentos (SLSA), requisitos de computação confiável, série de aprendizado sobre imutabilidade/atualizações/rollback, processo de inicialização e cifragem LUKS com TPM. A página inicial da documentação serviu de mapa. **Atenção:** a documentação tem páginas **de épocas diferentes** (ver "Inconsistência" abaixo).

| Fato | Detalhe |
|---|---|
| O que é | SO "mínimo, imutável e otimizado para contêiner", sucessor ativo do CoreOS Container Linux; provisionamento automatizado, imagens somente leitura e atualizações atômicas |
| Raiz | Todos os binários ficam em `/usr`, **partição separada e somente leitura**, protegida por **dm-verity**; o resumo de verificação é gerado na construção e **embutido no initrd** |
| Boot e A/B | UEFI → GRUB → kernel+initrd → pivô para a raiz. Duas partições `USR-A` e `USR-B`; o GRUB escolhe pela **prioridade e pelo atributo "sucesso"** (GPT). A partição inativa recebe a atualização |
| Atualização | Cliente `update_engine` **dentro da partição verificada**, com **chave pública embutida**; antes de instalar, a imagem é validada contra a **chave de assinatura de atualização**, que tem "um processo de segurança ainda mais forte" que a chave de imagens. Atualização é **atômica** e **reversível**; só imagens **inteiras** (sem atualização de pacotes soltos) |
| O que marca "boa" | Por padrão, o `update_engine` marca a partição como bem-sucedida **só por ter iniciado**. O próprio guia ensina a montar um **rollback automático** que exige o sucesso dos **serviços críticos** e reinicia por tempo se a saúde não vier, e avisa do risco de **laço de reinicialização** |
| Assinatura de imagens | Chave GPG **RSA de 4096 bits**, guardada cifrada, **vida de um ano**, renovação com **segredos divididos** entre mantenedores. Clássica: a fonte **não menciona** PQC |
| Cadeia de suprimentos | Tabela de conformidade **SLSA** (v0.1): afirma **nível 3** e trabalha para o 4. **Lacunas declaradas:** construção **hermética** (ainda não), cadeia de confiança **por TPM** (item de roteiro) e **aprovação de um segundo administrador** na infraestrutura de build (não imposta) |
| Reprodutibilidade | O texto diz que as construções são "100 % reprodutíveis", **mas** que a saída pode diferir **bit a bit** onde a construção embute **datas, nomes de máquina ou IDs de usuário** |
| Endurecimento (guia) | Único serviço que escuta por padrão: **`sshd`** (porta 22, todas as interfaces). Usuário `core` entra nos grupos `wheel` e **`docker`**; o acesso ao socket do Docker equivale a **`sudo`**. Opções: mascarar o `sshd`, desabilitar o usuário, restringir o socket, desligar SMT e USB |
| SELinux | Implementado, **mas não aplicado por padrão** (permissivo); o documento manda verificar contêineres por registros de negação e só então virar o modo. Limites: incompatível com volumes Btrfs e com volumes compartilhados entre contêineres |
| Disco e TPM | TPM2 para destravar a raiz, suportado **desde a versão 3913.0.1**. O guia admite que **prever o estado do sistema é frágil**: ou você perde o acesso, ou deixa uma brecha porque o estado não capturou toda modificação maliciosa, e que "um desenho de Linux que evite a maioria das modificações maliciosas **sem ser frágil** é ainda um tema em desenvolvimento". Com GRUB, os PCRs **não são previsíveis** por versão: ligar o segredo ao estado completo só funciona de forma confiável **com atualizações automáticas desligadas** e fora do primeiro boot. O padrão do `systemd-cryptenroll` liga ao **PCR 7**, "que não oferece muita proteção" |
| Extensões | As extensões OEM são lidas **sem medição e sem verificação prévia** de resumo, porque a política do dm-verity para extensões **não** é flexível o bastante para impedir extensões sem assinatura |
| **Inconsistência na documentação** | A página "Trusted Computing" ainda diz que só **TPM 1.2** é suportado e que o 2.0 virá "em uma versão futura", enquanto a página de LUKS afirma suporte a **TPM2** desde a 3913.0.1. Trato a de LUKS como a mais nova; **não verifiquei** qual vale hoje |

**Lição para o AEGIS (nossa):**
1. **"Atualização boa" tem de significar "o sistema serve"**, não "o cliente de atualização subiu". O R-C0-05 cobre atualização **interrompida**; **nada** cobre atualização que **completa e quebra o `aegisd`**. Ver Proposta P-16.
2. **A fragilidade da selagem por medição é nosso problema também.** O R-C0-07 diz "selado à medição do boot; medição diferente não abre", mas o Flatcar mostra o outro lado: **atualização legítima muda a medição** e trava o dono para fora, ou se desiste da proteção. A nossa exigência do usuário ("sem digitar chave") torna isso **crítico**. Ver Proposta P-17.
3. **A palavra "reprodutível" pede calibração.** O Flatcar a usa para uma construção que **difere em bits**. O nosso R-C0-01 exige **hash idêntico**, que é mais forte: devemos **só usar** o termo quando **zero bits** diferem e listar a causa de cada diferença. Ver Proposta P-18.
4. **A tabela SLSA com lacunas abertas é o formato de honestidade que queremos** (liga a R-X-06): o projeto diz o que **não** cumpre (hermético, TPM, segundo administrador). Ver Proposta P-19.
5. **SELinux permissivo por padrão** é o **terceiro** caso (Talos, Flatcar; o Bottlerocket é o contraexemplo). Reforça a P-9 do relatório 10, já aprovada (R-C1-17).
6. **Usuário no grupo `docker` equivale a `root`.** É a **autoridade ambiente** que o pilar 1 combate: o "grupo docker" do desenvolvedor comum é exatamente isso. Sem requisito novo: já é a razão de ser do C1.
7. **Chave de assinatura clássica (RSA, sem menção a PQC) e de um ano** contrasta com R-C0-08, R-C0-10 e R-C0-16: confirma que o nosso desenho (híbrido, raiz offline, rotação ensaiada) é **mais exigente** que o de um sistema maduro.

## 2. Cloud Hypervisor — nível A

**Fontes (repositório oficial):** `README`, `SECURITY.md`, **modelo de ameaças**, filtragem `seccomp`, modelo de dispositivos, VFIO e snapshot/restore (estas três lidas em parte). Documentação da branch principal em 2026-12-20.

| Fato | Detalhe |
|---|---|
| O que é | Monitor de máquinas virtuais (VMM) em **Rust**, sobre **KVM** ou Microsoft Hypervisor, baseado nos *crates* `rust-vmm`; foco em "cargas de nuvem" modernas, **emulação mínima** e **pequena superfície de ataque**; só 64 bits; **x86-64** e **AArch64** principais, RISC-V experimental. Kernel mínimo do hospedeiro: **6.8** |
| Dispositivos | Por padrão só **dispositivos legados** mínimos (porta serial, RTC, I/O APIC, desligamento por i8042 e ACPI). **Todos** os dispositivos `virtio` (bloco, rede, console, **vsock**, RNG, IOMMU, pmem), `vhost-user` e **VFIO** ficam **desligados** e se ligam em tempo de execução |
| Modelo de ameaças | Quatro grupos de interfaces: execução, gerenciamento, **convidado** (não confiável) e plano de dados. O VMM **confia** em CPU, microcódigo, kernel Linux e hipervisor de baixo; assume que o hospedeiro está **atualizado e com mitigações ligadas**, e **SMT desligado se preciso**. Protege o kernel do hospedeiro de código que **não usa** (não usa *user namespaces*, `AF_ALG` nem `splice()`, então falhas que dependem disso não são exploráveis por um convidado) |
| O que **não** protege | **Negação de serviço** vinda do convidado (pode derrubar o VMM "sem exploração", e se assume que o convidado "só prejudica a si mesmo"); consumo excessivo de CPU e memória (usar cgroups); **ataque por link simbólico** ao abrir arquivos (arquivos devem ficar em caminhos protegidos, ou ser passados por **descritor**); **bombas de descompressão** em imagens qcow2; **infecção de hardware** (firmware malicioso em dispositivo atribuído) |
| Entradas não confiáveis | Imagens de disco são tratadas como **não confiáveis**, exceto qcow2 e vmdk **com `backing_files`** ligado (desligado por padrão). Firmware e kernel do convidado: o VMM **não** confia; o convidado precisa confiar. **Snapshots são entrada confiável** para a restauração; a origem e o destino de uma migração "confiam totalmente um no outro"; TCP puro sem TLS "não é para produção" |
| PCI e vDPA | Por padrão, o dispositivo atribuído **acessa toda a memória do convidado**; mesmo com **IOMMU virtual**, no **x86-64 não há remapeamento de interrupções**, então o dispositivo "provavelmente" consegue **tomar o convidado** com MSIs maliciosas (no Arm, o GIC remapeia). Mesmo assim o VMM trata o dispositivo como **não confiável** quanto à memória **do próprio VMM** |
| *Userspace driver* | **Não é seguro** usar driver em espaço de usuário para dispositivo do VMM, **exceto** no Arm64 com virtio-IOMMU |
| Sandbox | O próprio VMM se isola com **Landlock** e **seccomp**: depois de isolado, mesmo código arbitrário no processo **não** acessa o que o sandbox bloqueia. **Limite declarado:** o Landlock não bloqueia sockets `AF_UNIX`; **enquanto isso não for implementado, fugas do sandbox não contam como vulnerabilidade** |
| `seccomp` | **Ligado por padrão**, com filtro **por thread** (vCPU, dispositivos virtio, servidor HTTP; a thread principal tem filtro mais restrito). A violação mata o processo e imprime número da chamada e nome da thread. Modos para depurar: `false` (desligar), `log` (registrar), `errno` (devolve `EPERM`, e o documento avisa que isso "transforma a violação em falha suave visível só como erro de chamada") |
| Política de segurança | **Corrupção de memória conhecida ou possível é considerada explorável** até prova em contrário; falha de alocação mal tratada também conta; relato por aviso privado do GitHub; **embargo de até 14 dias** com anúncio público do embargo; **lista pública** de organizações que recebem a correção antes (e critérios para entrar); **sem programa de recompensa**; incentiva ferramentas automáticas, **inclusive de IA**, com a ferramenta citada no relato |
| Confiança em computação confidencial | Mesmo com VM confidencial, o VMM **continua confiável** para o convidado: garantir que o acesso à memória privada falhe é papel do hardware, do firmware e do convidado |
| Migração e snapshot | Restaura em estado **pausado**; relógio do convidado ajustado ao retomar (`advance` por padrão); há modo de memória `ondemand` |

**Lição para o AEGIS (nossa):**
1. **O modelo "todo dispositivo desligado por padrão, ligado por configuração" é o que nós pedimos** em R-C1-18 (lista declarada de dispositivos por perfil). A fonte **sustenta** a escolha e mostra o formato.
2. **O VMM pode e deve se sandboxar** (Landlock + seccomp **por thread**, ligado por padrão). Hoje R-C1-16 mede se Landlock/seccomp servem **para o confinamento do projeto**; o Cloud Hypervisor mostra o outro uso: **confinar o próprio VMM**. E o limite declarado (**`AF_UNIX` fora do Landlock**) é **exatamente** o canal de controle por socket que escolhemos no R-C1-18: precisa de **namespace ou outro controle** por cima. Ver Proposta P-21.
3. **Arquivos por descritor, nunca por caminho controlado por não confiável**, e **sem *backing files*** em imagens não confiáveis: é direto para o nosso lançador (T-26) e para o disco de microVM. Ver Proposta P-22.
4. **Interrupt remapping** é a condição que separa "IOMMU de enfeite" de IOMMU de verdade: a fonte diz que sem ele o dispositivo "provavelmente" toma o convidado. Isso entra em **R-C0-18** (T-28), que hoje diz só "IOMMU ativo em modo restritivo". Ver Proposta P-20. **Atenção:** a frase da fonte é sobre o **IOMMU virtual do convidado**; para o **hospedeiro** (VT-d físico) **não verificamos** a situação do remapeamento. É tarefa de F1.
5. **O modo `errno` do seccomp** (devolve erro em vez de matar) é a **degradação silenciosa** que o relatório 09 pediu para evitar (R-C1-14, negação **distinguível**): o documento do próprio projeto avisa que vira "falha suave". O nosso modo de depuração deve ser **`log`**, nunca `errno`, e não pode ligar em release.
6. **"Snapshot é entrada confiável"** confirma R-C0-14 (cifrado e **autenticado**): quem restaura **confia**, então a **autenticidade** é nossa responsabilidade. Sem requisito novo.
7. **A política de segurança é um gabarito para o nosso R-X-05**: "corrupção de memória é explorável até prova em contrário" é uma regra de triagem barata e clara; o **embargo curto com lista pública de destinatários** é transparência que o nosso projeto **pode** copiar. Não propus requisito para evitar inflar o catálogo; fica como **sugestão para o texto** da política.
8. **DoS do convidado "só prejudica a si mesmo"** é uma premissa **aceitável para nuvem** e **não é** para o AEGIS: um agente em microVM que derruba o VMM **derruba o trabalho do desenvolvedor**. Ligar a **R-C5** (orçamentos) e a R-X-06 (declarar a premissa): a nossa afirmação de segurança **não** cobre disponibilidade da microVM.

## Comparativo (adiciona linhas às dos relatórios 09 e 10)

| Sistema | Unidade de isolamento | O que entrega bem | Preço ou limite declarado | O que levamos | O que **não** levamos |
|---|---|---|---|---|---|
| Flatcar | Nó (SO imutável) | `/usr` verificado, A/B, atualização inteira e reversível, SLSA com lacunas públicas | SELinux permissivo; "sucesso" por padrão = cliente subiu; selagem TPM frágil com atualização; assinatura sem PQC | Formato SLSA; rollback por saúde | Grupo `docker` do usuário `core`; `sshd` ligado |
| Cloud Hypervisor | VMM sobre KVM | Dispositivos desligados por padrão; VMM com Landlock + seccomp por thread; modelo de ameaças explícito | DoS do convidado aceito; `AF_UNIX` fora do Landlock; sem remapeamento de interrupções no x86-64 virtual | Dispositivos sob demanda; sandbox do VMM; arquivos por descritor | Premissa "convidado só prejudica a si mesmo" |

## O que isto diz sobre "o novo é a integração"

- Flatcar e Cloud Hypervisor **reforçam** a hipótese: cada um é excelente **na sua camada** (SO de nó, VMM) e **honesto sobre o que fica de fora**, mas nenhum **junta** raiz verificada, VMM confinado, selagem do disco por atualização **e** o projeto do desenvolvedor como unidade.
- O que eles têm em comum com o que queremos é a **honestidade do limite**: tabela SLSA com lacunas, modelo de ameaças com "isto não protegemos". Esse formato **já está** em R-X-06; as propostas abaixo **aplicam** o princípio a pontos concretos.

## Propostas (**aprovadas em 2026-12-20** e incorporadas ao [catálogo 08](08-requisitos.md))

| # | Proposta | Origem | Mapeia para | Virou |
|---|---|---|---|---|
| P-16 | A partição nova só é marcada **boa** depois que os **serviços críticos do AEGIS** (por exemplo `aegisd`) passam a verificação de saúde; se não passam em um prazo, o sistema **reverte sozinho** ao slot anterior, com proteção contra **laço de reinicialização**; testado com uma atualização que sobe mas quebra o `aegisd` | Flatcar | T-15; ST-UPD; F2; P0 (novo requisito) | R-C0-24 |
| P-17 | A **selagem do disco** à medição **sobrevive a atualização legítima** (política assinada ou medição prevista) **e** continua falhando com adulteração; **não** depende de observar PCRs localmente nem de desligar atualizações; ligar só ao PCR 7 **não conta** como proteção; teste: atualizar, reiniciar e abrir **sem digitar chave**; trocar kernel ou linha de comando e **não** abrir | Flatcar | T-12, T-13; ST-BOOT + ST-UPD; F2; P0 (novo requisito; complementa R-C0-07) | R-C0-25 |
| P-18 | O termo **"reprodutível"** só é usado para construção em que as duas reconstruções diferem em **zero bits**; qualquer diferença residual (data, nome de máquina, ID) é **listada por causa** e tratada como defeito | Flatcar | T-22; ST-REP; F2; P1 (refina R-C0-01) | refinamento de R-C0-01 |
| P-19 | O projeto publica uma **tabela de conformidade SLSA** (ou equivalente) com as **lacunas abertas** e o plano de cada uma, **atualizada a cada portão** | Flatcar | T-22, T-25; revisão de documento; F4; P1 (novo requisito) | R-X-08 |
| P-20 | O requisito de IOMMU (R-C0-18) passa a exigir **remapeamento de interrupções** ativo; sem ele, dispositivos externos e atribuídos a microVM são tratados como capazes de **tomar** o destino, e o AEGIS **avisa** | Cloud Hypervisor | T-28; ST-BOOT + hardware; F2; P1 (refina R-C0-18; **verificar na F1** a situação do VT-d físico) | refinamento de R-C0-18 |
| P-21 | O VMM das microVMs roda sob **seccomp por thread, ligado e não desativável em release**, e sob **Landlock**; o limite do `AF_UNIX` é coberto por **namespace ou outro controle**; o modo de depuração é **`log`**, nunca `errno` (que vira falha silenciosa) | Cloud Hypervisor | T-04; ST-DEP; F3; P0 (novo requisito) | R-C1-19 |
| P-22 | Arquivos entregues ao VMM vão **por descritor**, nunca por caminho que um não confiável escolhe; imagens de disco de microVM **não usam *backing files*** (formatos que os exigem ficam desligados) | Cloud Hypervisor | T-04, T-26; ST-DEP + fuzzing; F3; P1 (novo requisito) | R-C1-20 |

## O que **não** foi lido

- **Flatcar:** página de **Secure Boot** (não encontrei página dedicada), documentação de **sysext**, do **Nebraska** e do servidor de atualização, e a especificação do Ignition. A série de aprendizado foi lida em parte (partições, imutabilidade, boot, rollback automatizado).
- **Cloud Hypervisor:** documentos de **migração ao vivo**, **vsock** e **vhost-user** não foram lidos; o modelo de dispositivos, o VFIO e o snapshot foram lidos **em parte**. Não vimos o **histórico de vulnerabilidades**.
- **Não verificamos** qual das duas páginas do Flatcar sobre TPM está atual, nem o estado do remapeamento de interrupções do **hardware** x86-64 comum.
- Nenhum dado de **desempenho** de terceiros.

## Tarefas abertas

- [x] Propostas P-16 a P-22 aprovadas e incorporadas (cinco requisitos novos e dois refinamentos).
- [ ] Spike R-C1-16 (F1) deve incluir o Cloud Hypervisor ao lado de Firecracker, gVisor e Landlock/seccomp.
- [ ] F1: verificar remapeamento de interrupções no VT-d físico das máquinas da matriz de hardware.
- [ ] Relatório "o que já existe" por função D01–D18.
- [ ] Pergunta de F1 (herdada do relatório 10): quanto do espaço de usuário é nosso e quanto é reuso (systemd, GNU).
- [ ] Revisão por pares deste relatório (**sem revisão externa**).
