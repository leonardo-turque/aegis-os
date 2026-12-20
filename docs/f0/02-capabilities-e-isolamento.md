# F0 · Relatório 02 — Capabilities, confinamento e isolamento forte

> Estado: **rascunho 1**, 2026-12-19. Confiança: **B** = fonte secundária lida por resumo; **C** = conhecimento prévio sem fonte nesta rodada.

## Pergunta

O que o Linux consegue impor hoje para "sem autoridade ambiente" e quando é preciso uma microVM?

## Primitivas do Linux (o que existe)

| Primitiva | Para que serve ao AEGIS | Estado |
|---|---|---|
| **Landlock** | Restringir sistema de arquivos, rede e escopo de um processo **sem privilégio**; empilhável com outros LSMs | O ABI documentado vai até a versão **12**. Regras de rede TCP desde o ABI 4, UDP desde o ABI 10; escopo de sockets Unix abstratos e sinais desde o ABI 6; regras sobre namespaces e capabilities no ABI 12. A documentação recomenda detectar o ABI em tempo de execução e usar o subconjunto disponível. [Documentação do kernel](https://www.kernel.org/doc/html/latest/userspace-api/landlock.html). Confiança **B** (qual kernel trouxe cada ABI: confirmar no `landlock.h`) |
| Namespaces, cgroups, seccomp | Isolar visão de recursos, limitar uso, filtrar chamadas | Maduros. Confiança **C** |
| eBPF LSM | Políticas dinâmicas e observação | Maduro, exige kernel configurado para isso. **C** |
| Passagem de descritores (SCM_RIGHTS), `pidfd`, `openat2` | Capability como descritor de arquivo | Maduro. **C** |
| Namespaces de usuário | Base de contêineres sem root | Superfície de ataque histórica; política de uso a decidir na F1. **C** |

**Leitura:** o Linux moderno oferece quase tudo para um modelo de capabilities **por processo**, e o Landlock cobre rede e escopo, antes um buraco. O que falta é a **cola**: um corretor (`aegisd`) que concede, restringe e revoga, e a integração com toolchains reais, onde o confinamento costuma quebrar o `cargo`, o `npm` e o `pip`.

## Isolamento forte (microVM)

| Dado | Valor | Fonte | Confiança |
|---|---|---|---|
| Firecracker: tempo da chamada `InstanceStart` até o `init` do guest | ≤ 125 ms (1 vCPU, 128 MiB, kernel mínimo, sem console serial) | [Especificação do Firecracker](https://github.com/roypat/firecracker/blob/main/SPECIFICATION.md) | B |
| Firecracker: sobrecarga de memória do VMM | ≤ 5 MiB na mesma configuração | idem | B |
| Restauração de snapshot | Sem número oficial; depende de memória, vCPUs e dispositivos. Medidas isoladas de terceiros falam em dezenas de ms | [Firecracker vs Docker (Hugging Face)](https://huggingface.co/blog/agentbox-master/firecracker-vs-docker-tech-boundary), post de blog | **C+** (uma pessoa, uma máquina) |
| Segurança dos snapshots | Contêm memória do guest e podem ter segredos: devem ser cifrados e autenticados | documentação de Firecracker, via resumo | B |

**Leitura:** a meta provisória "ambiente descartável em menos de 1 s" (D16) é **plausível**, mas só é um dado depois de medida no nosso hardware e com nosso guest (F1). Há um requisito novo: **snapshots de microVM contêm segredos** e entram no escopo do cofre e do modelo de ameaças.

## Sistemas de referência a estudar na F1 (leitura primária pendente)

Capsicum, o modelo de capabilities do Fuchsia, seL4, Qubes, gVisor, Kata, Cloud Hypervisor. Para cada um: o que o modelo garante, o que custa, o que **não** serve a nós. Nesta rodada **não** foram lidas fontes primárias; o conteúdo acima desses sistemas está em **C**.

## O que muda no plano

- Landlock com rede (ABI ≥ 4) é requisito mínimo de kernel; critério de escolha do LTS na F1 (ver [13-plano-pqc.md](../13-plano-pqc.md) para os critérios de PQC).
- Adicionar ao modelo de ameaças: segredos em snapshots de microVM (T-14).
- Medir na F1: tempo de snapshot, restauração e partida **com o nosso guest** e com `cargo`/`npm` dentro.

## Lacunas

- Qual ABI do Landlock cada LTS candidato oferece.
- Política para user namespaces.
- Quais toolchains quebram sob confinamento e por quê (experimento F1).
