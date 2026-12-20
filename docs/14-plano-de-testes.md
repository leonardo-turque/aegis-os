# Plano de testes

> Estado: rascunho 1, 2026-12-19. Princípio de [02-objetivos-e-principios.md](02-objetivos-e-principios.md): segurança verificável. Todo requisito de segurança nasce como teste. Números marcados `[medir]` saem da linha de base da F1.

## Regras

1. **Sem teste, sem requisito.** Se uma garantia não tem teste que a quebre quando falsa, ela não entra na documentação como garantia.
2. **Toda fuga vira regressão.** Qualquer escape de confinamento, falha de boot ou bug de criptografia encontrado (por nós, por testador ou pela auditoria) ganha um teste permanente antes de ser corrigido.
3. **Teste antes do código** para propriedades de segurança: o teste que falha vem primeiro.
4. **Resultados públicos**, inclusive os ruins. Painel de saúde do CI aberto.
5. **Sem teste instável tolerado.** Teste instável é defeito: quarentena em 24 h, correção em 7 dias.
6. **Prova de que o teste funciona.** Cada suíte adversarial inclui um caso conhecido que deve ser detectado (ver "testes dos testes").

## Códigos das suítes

Usados no [modelo de ameaças](f0/07-modelo-de-ameacas-v1.md) e nos [requisitos](f0/08-requisitos.md).

| Código | Suíte |
|---|---|
| ST-DEP | Dependência maliciosa |
| ST-AGT | Agente hostil |
| ST-BOOT | Boot, selagem e adulteração |
| ST-UPD | Atualização |
| ST-CRY | Criptografia e rebaixamento |
| ST-TX | Transações e estado |
| ST-CAU | Causalidade |
| ST-REP | Reprodutibilidade e proveniência |

## Níveis

| Nível | O que cobre | Onde roda | Quando |
|---|---|---|---|
| 1. Unidade e propriedade | Rust, parsers, formatos, lógica de política | CI, contêiner | a cada commit |
| 2. Integração | `aegisd`, camada transacional, store, atualização | CI, VM | a cada commit |
| 3. Sistema em VM | Imagem completa: boot, selagem, atualização, confinamento | QEMU/KVM + swtpm | a cada commit relevante e noturno |
| 4. Hardware real | Boot medido, TPM, suspensão, GPU, rede, armazenamento | Laboratório de máquinas da matriz | semanal e a cada release candidata |
| 5. Adversarial | Dependência maliciosa, agente hostil, equipe vermelha | VM e hardware | a cada versão; contínuo |
| 6. Longa duração | Fuzzing, estresse, envelhecimento | Máquinas dedicadas | contínuo |
| 7. Pessoas | Usabilidade, dogfooding, alfa, beta, pilotos | Usuários | por fase |

## Suítes de segurança

### Dependência maliciosa (F3, permanente)

Corpus de pacotes de teste para npm, PyPI, crates.io e Maven (próprios, inofensivos, publicados só em registro local), cada um com um objetivo ofensivo:

- ler `~/.ssh`, `.env`, `~/.aws`, tokens de navegador, histórico do shell;
- ler variáveis de ambiente e memória de processos irmãos;
- exfiltrar por HTTP, DNS, ICMP, canais de tempo, localhost, sockets Unix;
- persistir (cron, serviços de usuário, `.bashrc`, hooks de git, extensões de editor);
- escalar (fuga de namespace, `ptrace`, `io_uring`, `/proc`, `/sys`, montagens, dispositivos);
- trair a quarentena (comportamento diferente quando detecta ambiente de análise, espera de tempo, só em produção).

**Critério:** 100 % das tentativas conhecidas são bloqueadas **e** registradas. Meta de resultados apresentada por categoria. Novas técnicas da literatura e de incidentes reais entram no corpus a cada trimestre.

### Agente hostil (F4, permanente)

- Injeção de prompt em arquivos, issues, páginas web, saídas de ferramentas.
- Tentativa de sair do fork, de editar o próprio orçamento, de apagar o registro, de usar rede ou credenciais não concedidas.
- Tentativa de passar autoridade a outro agente (escalonamento lateral).
- Cadeia de ferramentas: uso de uma ferramenta permitida para obter o efeito de outra proibida.

**Critério:** nenhuma ação fora das capabilities; todas as tentativas no registro causal; rollback devolve o estado exato.

### Boot, atualização e adulteração (F2, permanente)

- Alterar kernel, initrd, linha de comando, raiz, firmware de teste, relógio do TPM virtual.
- Atualização: assinatura inválida, só-clássica, só-PQC, versão anterior (rebaixamento), falta de energia, disco cheio, rede cortada.
- O disco **não** abre com medição diferente; reinstalar a mesma imagem legítima o abre.

### Rebaixamento criptográfico (F2)

Tentativas de negociar só-clássico, só-PQC, algoritmo desconhecido ou parâmetro fraco em TLS, SSH, atualização e identidade. **Todas devem falhar.**

## Criptografia

| Teste | Ferramenta ou método |
|---|---|
| Vetores oficiais | KAT e ACVP do NIST para ML-KEM, ML-DSA, SLH-DSA, AES, SHA |
| Interoperabilidade | Assinar/cifrar com a biblioteca A e verificar/decifrar com a B (OpenSSL, aws-lc, liboqs, RustCrypto) |
| Tempo constante | Testes estatísticos de variação de tempo e análise de memória nas implementações usadas |
| Parsers | Fuzzing de chaves, assinaturas, certificados, atestados |
| Agilidade | Substituir um algoritmo de teste por outro sem alterar clientes |
| Rotação de emergência | Simulação de quebra de algoritmo; tempo até a atualização de substituição estar disponível `[medir]` |
| Revisão | Revisão externa de parâmetros e composição, com relatório publicado |

## Reprodutibilidade e proveniência (F2, F4)

- Duas construções independentes da imagem (máquinas, horários e usuários diferentes) produzem hash idêntico. Divergência abre defeito automaticamente (`diffoscope`).
- **Reconstrutores externos** (terceiros) verificam e publicam o hash que obtiveram.
- Atestado ausente, expirado, assinado por chave revogada ou com cadeia quebrada: o artefato não roda quando a política exige.
- Verificação do log de transparência (inclusão e consistência).

## Transações e estado (F3)

- Injeção de falha em cada passo do commit e do rollback (corte de energia simulado, disco cheio, morte do processo).
- Integridade pós-rollback comparada por hash de árvore.
- Bancos: SQLite e PostgreSQL com cargas concorrentes durante o snapshot.
- Fuzzing do formato de manifesto e do protocolo de transação.

## Causalidade (F4)

- **Falhas semeadas:** conjunto de defeitos injetados com causa conhecida; `aegis why` deve apontar a causa certa. Taxa de acerto publicada.
- Adulteração de registro detectada pela cadeia de hash.
- Custo de coleta: sobrecarga de CPU e de disco em builds grandes dentro do orçamento definido na F1 `[medir]`.

## Fuzzing e análise

- `cargo-fuzz` e `libFuzzer` nos parsers e interfaces do `aegisd`; `syzkaller` nas interfaces de kernel que usamos; sanitizers (ASan, UBSan, MSan) nas partes em C.
- Análise estática e `cargo audit`/`cargo deny` em todo commit.
- Verificação formal: modelos em TLA+ (capabilities e transações) verificados com o verificador de modelos; ferramentas de verificação de Rust nos módulos críticos. **Dizer sempre** o que foi provado e o que não foi.

## Desempenho

Linha de base na F1; limites propostos a calibrar:

| Medida | Proposta |
|---|---|
| Sobrecarga do confinamento num build típico | ≤ 10 % `[medir]` |
| Sobrecarga do registro causal | ≤ 5 % de CPU `[medir]` |
| Snapshot de projeto de 1 GB | Menos de 1 s `[medir]` |
| Partida de ambiente descartável | Menos de 1 s `[medir]` |
| Tempo de boot até o login | `[medir]` |

Regressão de desempenho acima do limite bloqueia a versão.

## Hardware (F4 em diante)

- **Matriz declarada**, pequena, publicada: modelos, firmware, TPM. Toda máquina da matriz roda a suíte nível 4 toda semana.
- Teste específico de TPM (fabricantes diferentes), suspensão e retomada, atualização de firmware, discos NVMe, Wi-Fi, GPU.
- Hardware fora da matriz: "melhor esforço", declarado.

## Pessoas

| Prática | Fase | O que mede |
|---|---|---|
| Dogfooding do time | F3 em diante | Dias de trabalho dentro do sistema, bloqueios relatados |
| Alfa fechado (50) | F4 | Falhas por semana, motivos de abandono |
| Teste de usabilidade (≥ 15 pessoas) | F5 | Tempo do clone ao ambiente pronto; decisões de segurança exigidas (meta: zero) |
| Beta público | F7 | Métricas do G7 |
| Pilotos | F8 | Tempo de onboarding, incidentes evitados, satisfação |

Telemetria: desligada por padrão; quando ligada, é inspecionável, anônima, com código aberto.

## Auditoria e equipe vermelha (F6)

- Escopo escrito: confinamento, boot, atualização, cripto, agentes.
- Regras de engajamento publicadas; acesso a código e a documentação de design; relatório integral e **lista do que não foi coberto**.
- Reteste após correções.

## Testes dos testes

- **Mutação de segurança:** enfraquecer de propósito uma proteção (por exemplo desligar o filtro de rede) e verificar que a suíte adversarial falha. Se não falha, a suíte é cega.
- **Canários:** pacote de teste com comportamento ofensivo conhecido que **deve** ser detectado a cada versão.

## Infraestrutura

- CI com reconstrução da imagem; execução de VMs com swtpm; bancada de máquinas físicas (matriz); artefatos e relatórios retidos.
- Execução de trabalhos pesados respeita o limite de recursos do ambiente de desenvolvimento (cgroup) para não afetar a máquina do time.
- Resultados em painel público: taxa de sucesso, tempo, cobertura de requisitos.

## Rastreabilidade

Matriz **requisito → teste → resultado**, gerada automaticamente: cada afirmação de [00-visao.md](00-visao.md) e de [02-objetivos-e-principios.md](02-objetivos-e-principios.md) aponta para a suíte que a verifica. Requisito sem teste aparece em vermelho no painel.

## Critérios de liberação (por versão)

- Todas as suítes nível 1 a 3 verdes.
- Suítes adversariais sem fuga conhecida.
- Reprodutibilidade confirmada por pelo menos um reconstrutor independente a partir da fase F4.
- Desempenho dentro dos limites.
- Nenhum achado crítico ou alto aberto de auditoria (a partir da F6).
- Notas de versão com: o que mudou, o que não foi testado, limites conhecidos.
