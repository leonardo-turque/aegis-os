# F0 · Relatório 02 — Capabilities, confinamento e isolamento forte

> Estado: **rascunho 2**, 2026-12-20, refeito com fontes primárias ([fontes.md](fontes.md)). Níveis: **A** primária lida · **B** secundária · **C** conhecimento prévio sem fonte.

## Pergunta

O que o Linux consegue impor hoje para "sem autoridade ambiente" e quando é preciso uma microVM?

## Landlock (documentação do kernel, página da versão 7.4-rc7) — nível A

| Capacidade | Desde |
|---|---|
| Linux com Landlock introduzido | 5.13 (precisa estar habilitado na compilação) |
| Regras de rede **TCP** (conectar e ouvir por porta) | ABI 4 |
| Escopo de sockets Unix abstratos e de sinais | ABI 6 |
| Regras de rede **UDP** | ABI 10 |
| Regras sobre **capabilities** e **namespaces** | ABI 12 (a mais nova na documentação lida) |
| Truncar arquivo, ioctl, reiniciar log, etc. | ABIs 3, 5, 7, 8, 9, 11 |

Como usar: ler o ABI em tempo de execução (`LANDLOCK_CREATE_RULESET_VERSION`) e mascarar o que o kernel em uso não suporta. **Não** achamos na documentação a tabela "ABI → versão do kernel"; isso sai do `landlock.h` na F1 (lacuna).

**Leitura:** o Landlock cobre sistema de arquivos, rede TCP/UDP, sinais, sockets abstratos, capabilities e namespaces, tudo **sem privilégio**. Para "rede como capability" (D01, D14) o piso é ABI 4; para UDP, ABI 10. Falta a cola: o corretor `aegisd` que concede, restringe e revoga, e a integração com toolchains reais.

## Isolamento forte: Firecracker (repositório oficial) — nível A

| Dado | Valor oficial | Observação |
|---|---|---|
| Tempo de `InstanceStart` até o `/sbin/init` do guest | ≤ 125 ms | 1 vCPU, 128 MiB, **kernel mínimo**, sem console serial; medido em instâncias **bare metal** de nuvem |
| Sobrecarga de memória do VMM | ≤ 5 MiB | Aumenta com carga (por exemplo muitas conexões vsock) |
| Desempenho de CPU do guest | > 95 % do bare metal | O teste de integração está marcado **"pendente"** |
| Restauração de snapshot | **Sem número oficial** | Depende de memória, vCPUs, dispositivos. Latência **alta com cgroups v1** (recomendam v2) |
| Snapshots diferenciais | **Developer preview** | |
| Rede após restaurar | **Não** é garantida | Precisa de tratamento específico |

O número "28 ms" que apareceu na busca vinha de **um blog pessoal**, não da documentação (nível C). Não o usamos como dado.

### Segurança dos snapshots (achado novo, nível A)

1. **Os arquivos de snapshot são considerados confiáveis** pelo Firecracker. Ele só confere uma soma **CRC de 64 bits**, que protege contra corrupção acidental, **não contra adulteração**. A documentação manda **autenticar e cifrar** os snapshots quando atravessam fronteira de confiança.
2. **Retomar o mesmo snapshot mais de uma vez é inseguro** sem tratamento: identificadores, números aleatórios e sementes, o *pool* de entropia do guest e **tokens criptográficos** deixam de ser únicos entre os clones. A documentação cita que, sem um mecanismo forte para garantir unicidade, retomar duas vezes é considerado inseguro.

**Impacto no plano:** D16 (ambientes descartáveis instantâneos) se baseia justamente em retomar um mesmo snapshot muitas vezes. Isso só é seguro com **reseed de entropia e regeneração de identidade a cada clone**. Vira ameaça **T-27** e requisito **R-C1-13** (ver [07](07-modelo-de-ameacas-v1.md) e [08](08-requisitos.md)).

## Lição do CVE-2026-12537 (Gemini CLI), nível A

O registro público do CVE descreve execução remota **antes do sandbox**, no **lançador do contêiner**, acionada por um arquivo `.gemini/.env` malicioso em CI sem interface (CVSS v4: 10,0, crítico; corrigido nas versões 0.39.1 da CLI e 0.1.22 da Action). A lição estrutural: **o código que lança o confinamento também lê configuração hostil**. Se o `aegisd` interpretar o manifesto do projeto **fora** do confinamento, o manifesto vira vetor de execução. Vira **T-26** e **R-C1-12**: o manifesto é lido e validado por um auxiliar já confinado, de superfície mínima, escrito em Rust e fuzzado.

## Sistemas de referência (ainda sem leitura primária)

Capsicum, o modelo de capabilities do Fuchsia, seL4, Qubes, gVisor, Kata, Cloud Hypervisor: o que está escrito sobre eles aqui é **C** e continua na lista de leitura da F1. Também em **C**: namespaces, cgroups, seccomp, eBPF LSM, SCM_RIGHTS, política de user namespaces.

## O que muda no plano

- Piso de kernel: Landlock com **ABI ≥ 4** (rede TCP); UDP exige ≥ 10.
- Medir na F1: partida, snapshot e restauração **com o nosso guest** e com `cargo`/`npm` dentro; os 125 ms oficiais são o melhor caso.
- Snapshots: cifrar e autenticar; clones exigem reseed (T-14, T-27).
- Manifesto: leitura confinada (T-26).

## Lacunas

- Mapa ABI do Landlock → versão do kernel (em `landlock.h`).
- Política para user namespaces.
- Quais toolchains quebram sob confinamento (experimento F1).
