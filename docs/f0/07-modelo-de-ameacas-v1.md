# Modelo de ameaças v1

> Estado: **rascunho 1**, 2026-12-19, para revisão por pares (G0). Expande o resumo de [04-seguranca-e-criptografia.md](../04-seguranca-e-criptografia.md). É um documento vivo: toda fuga encontrada e toda decisão de ADR o atualizam.

## 1. O que protegemos (ativos)

| ID | Ativo | Por quê importa |
|---|---|---|
| A1 | Credenciais do desenvolvedor (SSH, tokens de nuvem, npm, GitHub, `.env`, cofre de senhas) | Alvo principal dos ataques à cadeia de suprimentos (relatório 01) |
| A2 | Código-fonte e histórico dos projetos | Propriedade intelectual; adulteração |
| A3 | Dados dos projetos (bancos locais, arquivos) | Perda e vazamento |
| A4 | Integridade do sistema (imagem, kernel, boot, atualizações) | Base de todas as garantias |
| A5 | Chaves de identidade e de assinatura (pessoa, máquina, projeto, build, agente; raiz de atualização) | Quem as tem, controla a confiança |
| A6 | Registro causal e atestados | Prova do que aconteceu; precisa ser inadulterável |
| A7 | Privacidade (histórico, telemetria, conteúdo) | Confiança do usuário |
| A8 | Tráfego de rede do desenvolvedor | Alvo de "colher agora, decifrar depois" |

## 2. Quem ataca (adversários)

| ID | Adversário | Capacidade |
|---|---|---|
| X1 | Autor de dependência maliciosa (npm, PyPI, crates, Maven) | Executa código na máquina e no CI do desenvolvedor, via instalação, build ou execução |
| X2 | Comprometedor de uma conta legítima de publicador | Idem, com a **reputação** de um pacote confiável |
| X3 | Conteúdo hostil lido por agente (issue, página, arquivo) | Injeta instruções no agente |
| X4 | Agente de IA que erra (sem malícia) | Age além do pedido, destrutivamente |
| X5 | Atacante de rede | Observa, grava, modifica tráfego |
| X6 | Atacante com a máquina desligada nas mãos (roubo) | Acesso físico ao disco |
| X7 | Atacante de cadeia de atualização (servidor, espelho, CDN) | Serve imagem ou metadados maliciosos |
| X8 | Adversário com computador quântico no futuro | Quebra criptografia clássica gravada ou assinaturas antigas |
| X9 | Insider/colaborador malicioso de projeto | Commit hostil, manifesto de projeto hostil |
| X10 | Atacante com acesso breve às portas da máquina **ligada** (cabo, dock, carregador, pendrive ou placa adulterados; periférico malicioso entregue ao usuário) | Fala com o hardware por DMA (Thunderbolt/PCIe), por USB (função oculta, teclado falso) ou por mídia com sistema de arquivos hostil |

## 3. Fronteiras de confiança

```
[ Internet / registros / modelos ]
          │  (X1 X2 X3 X5 X7)
[ Rede ] ── política de rede por projeto (capability)
          │
[ Cápsula do projeto ] ── processos gerenciados (sem autoridade ambiente)
          │  aegisd (corretor)  ◄── manifesto (não confiável até confirmado)
[ Serviços do sistema: cofre, atualização, registro ]
          │
[ Kernel Linux ]  ◄── superfície grande (fora do escopo: execução no kernel)
          │
[ Firmware / TPM / hardware ]
```

Dentro da cápsula nada é confiável. O `aegisd`, o cofre, o serviço de atualização e o registro formam a **base de confiança** (TCB), que deve ser pequena, em Rust e especificada formalmente onde crítico.

## 4. Ameaças, mitigações e testes

Suítes de teste referenciadas (detalhe em [14-plano-de-testes.md](../14-plano-de-testes.md)): **ST-DEP** dependência maliciosa, **ST-AGT** agente hostil, **ST-BOOT** boot, **ST-UPD** atualização, **ST-CRY** criptografia, **ST-TX** transações, **ST-CAU** causalidade, **ST-REP** reprodutibilidade.

| ID | Ameaça | Adv. | Ativo | Mitigação (camada, função) | Teste | Risco residual |
|---|---|---|---|---|---|---|
| T-01 | Dependência lê `~/.ssh`, `.env`, tokens | X1 X2 | A1 | C1 sem autoridade ambiente; D01, D04 | ST-DEP | Fuga do confinamento por falha do kernel |
| T-02 | Dependência exfiltra por rede (HTTP, DNS, outros canais) | X1 X2 | A1 A2 | Rede como capability; D02, D14 | ST-DEP | Canais laterais de baixa banda |
| T-03 | Script de instalação persiste (cron, hooks, `.bashrc`, extensões de editor) | X1 X2 | A4 A1 | Quarentena em fork; promoção por diff; D02 | ST-DEP | Persistência em arquivos que o desenvolvedor aprova sem ler |
| T-04 | Dependência escala privilégio no kernel | X1 X2 | A4 | Kernel endurecido; seccomp, Landlock; microVM para código não confiável | ST-DEP | Vulnerabilidade 0-day do kernel (fora do escopo, mitigada por microVM) |
| T-05 | Comportamento malicioso só **depois** da quarentena ou condicionado ao ambiente | X1 X2 | A1 | D03 lockfile comportamental; D11 atestado; política de rede em produção | ST-DEP (canários) | **Aceito**: não há detecção perfeita |
| T-06 | Comprometedor publica versão infectada com conta legítima | X2 | A1 A2 | C1 limita o dano; D03 mostra mudança de comportamento | ST-DEP | Dano dentro das capabilities concedidas |
| T-07 | Manifesto de projeto hostil pede poder demais | X9 | A1 | Confirmação humana na primeira entrada e a cada mudança; D01 | ST-DEP, teste de usabilidade | Usuário aprova por fadiga |
| T-08 | Agente executa injeção de prompt | X3 | A1 A2 A3 | C5: capabilities, fork, orçamento; D09; D10 (pesquisa) | ST-AGT | Agente gera código malicioso que o humano aprova |
| T-09 | Agente exfiltra via ferramenta permitida | X3 | A1 | Broker: nunca recebe a chave, só uso com escopo, taxa e registro; D04 | ST-AGT | Uso legítimo do mesmo poder |
| T-10 | Agente destrói dados | X4 X3 | A2 A3 | Fork e transações; rollback; D05 | ST-AGT, ST-TX | Efeito externo irreversível (rede bloqueada por padrão) |
| T-11 | Agente edita seu orçamento, registro ou política | X3 X4 | A6 | Orçamento e registro fora da cápsula do agente | ST-AGT | — |
| T-12 | Adulteração do kernel, initrd, cmdline ou raiz | X6 X7 | A4 | dm-verity, UKI assinada, cadeia dupla de boot (ver 13), TPM | ST-BOOT | Firmware comprometido (fora do escopo) |
| T-13 | Roubo do dispositivo desligado | X6 | A1 A2 A3 | LUKS2 selado ao TPM e ao boot medido | ST-BOOT | Ataques físicos ao TPM (declarado) |
| T-14 | Segredos em snapshots de microVM e de projeto; snapshot adulterado (o Firecracker só confere CRC-64, não autenticidade) | X6 X1 | A1 | Snapshots cifrados **e autenticados** por nós; escopo do cofre | ST-TX | Snapshot em disco comprometido junto à chave |
| T-15 | Atualização maliciosa, antiga (rebaixamento) ou truncada | X7 | A4 | Assinatura híbrida, papéis separados, versão monotônica; A/B | ST-UPD | Comprometimento simultâneo de chaves de papéis diferentes |
| T-16 | Comprometimento da chave raiz de atualização | X7 X8 | A5 | Raiz offline com SLH-DSA + par híbrido; cerimônia; rotação | ST-UPD, ST-CRY | Erro humano na cerimônia |
| T-17 | Quebra de um algoritmo (clássico ou PQC) | X8 | A5 A8 | Sempre híbrido; agilidade; rotação de emergência | ST-CRY | Quebra **simultânea** dos dois |
| T-18 | "Colher agora, decifrar depois" do tráfego | X5 X8 | A8 | Troca de chaves híbrida (ML-KEM + X25519) em TLS e SSH | ST-CRY | Software de terceiros sem PQC sai em claro clássico |
| T-19 | Rebaixamento criptográfico forçado | X5 | A8 A5 | Híbrido obrigatório, lista de algoritmos fixa | ST-CRY | — |
| T-20 | Falha de implementação criptográfica (canal lateral, erro) | X5 X8 | A5 A8 | Só bibliotecas auditadas; KAT; tempo constante; revisão externa | ST-CRY | Bug desconhecido |
| T-21 | Adulteração do registro causal ou dos atestados | X1 X3 X4 | A6 | Encadeamento por hash; checkpoints assinados; registro fora da cápsula | ST-CAU | Registro apagado por quem controla o kernel |
| T-22 | Imagem do sistema não reproduzível (sabotagem de build) | X7 X9 | A4 | Build reprodutível; reconstrutores independentes; atestados | ST-REP | Comprometimento de todos os reconstrutores |
| T-23 | Atacante usa segredo vazado em arquivo, log ou commit | X1 X4 | A1 | D17 detecção; D04 evita a presença do segredo | ST-DEP | Padrões não reconhecidos |
| T-24 | Telemetria ou relatório vaza dados do usuário | — | A7 | Desligada por padrão; inspecionável; anônima | Revisão de privacidade | — |
| T-25 | Serviço de atualização ou de registro comprometido torna a máquina vulnerável a todos | X7 | A4 | Verificação no cliente (não confia no transporte); múltiplos espelhos; log de transparência | ST-UPD | — |
| T-26 | Lançador do confinamento lê configuração hostil do projeto **antes** de confinar e executa código (caso CVE-2026-12537, fora do nosso produto) | X9 X1 | A1 A4 | Manifesto lido e validado por auxiliar **já confinado**, superfície mínima, Rust, fuzzing; `aegisd` nunca interpreta arquivo do projeto fora da cápsula | ST-DEP, fuzzing do parser | Bug no próprio auxiliar |
| T-27 | Clones retomados do mesmo snapshot de microVM repetem entropia, identificadores e tokens | X1 X5 | A1 A5 | Reseed de entropia e regeneração de identidade a cada clone; um snapshot só é retomado uma vez sem esse tratamento | ST-TX, ST-CRY | Estado único esquecido por software de terceiros |
| T-28 | Periférico malicioso ou adulterado com o computador **ligado**: DMA por Thunderbolt/PCIe lendo ou escrevendo memória (segredos, chaves, kernel), USB com função oculta ou teclado falso, pendrive com sistema de arquivos hostil que explora o kernel ao montar | X10 | A1 A4 A5 | IOMMU em modo restritivo por padrão; dispositivo novo em porta externa só com **ação explícita do usuário** e nunca com a sessão bloqueada; mídia removível montada sem execução (`noexec`, `nosuid`, `nodev`); microVM não recebe dispositivo por passthrough por padrão; análise de sistema de arquivos não confiável fora do kernel quando possível (**verificar na F1** quais mecanismos o hardware e o kernel oferecem) | ST-BOOT + hardware (dispositivos DMA e USB simulados) | Hardware sem IOMMU ou com firmware defeituoso (premissa declarada); dispositivo que o **próprio usuário** autoriza; canais laterais |

## 5. Fora do escopo (declarado)

- Execução de código no **kernel** (Linux monolítico): reduzimos a superfície; microVM como camada adicional.
- Firmware e hardware comprometidos além do que a medição de boot detecta.
- Acesso físico à máquina **ligada e desbloqueada** (digitar como o usuário). T-28 cobre só o **periférico** com a sessão bloqueada ou ligado sem o usuário perceber.
- Engenharia social contra o próprio usuário.
- Falha na revisão humana do diff (fadiga de aprovação): medimos em testes de usabilidade, não eliminamos.

## 6. Revisão

- Revisores externos convidados (comunidade, pesquisadores) por issue no GitHub; comentários e respostas públicas.
- Versão 2 incorporará achados da F0 e da pesquisa com desenvolvedores, e será o insumo do G1.
