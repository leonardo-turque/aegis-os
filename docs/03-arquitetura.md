# Arquitetura

> Todas as escolhas abaixo são **propostas** a serem validadas por ADR e spikes no Marco M0. Onde há incerteza real, está marcado.

## Visão em camadas

Cada camada depende da anterior e já é útil sozinha. A ordem não é opcional.

```
 C6  Experiência do desenvolvedor (Cloister Center, CLI, integração com editores, frota)
 C5  Agentes de IA como principais
 C4  Causalidade: registro, consulta, replay
 C3  Proveniência: builds reprodutíveis, atestados, política "sem origem, sem execução"
 C2  Estado transacional: snapshots, diff, commit, rollback por projeto
 C1  Autoridade: capabilities, sem autoridade ambiente
 C0  Fundação: imagem imutável, boot medido, identidade e criptografia híbrida PQC
 --  Kernel Linux (LTS, endurecido)
```

## Base: uma distro própria sobre o kernel Linux

| Item | Proposta | Observação |
|---|---|---|
| Kernel | Linux LTS (kernel.org), configuração endurecida (recomendações do KSPP), Landlock, eBPF, LSM empilhável | Rust no kernel só onde já é suportado e útil |
| Espaço de usuário | glibc, coreutils, systemd como init **na primeira fase** | glibc por compatibilidade com toolchains de desenvolvimento; systemd é pragmático e substituível depois |
| Sistema de build | Receitas declarativas, builds reprodutíveis, bootstrap a partir de código-fonte | **Decisão aberta**: avaliar Yocto/OpenEmbedded, Buildroot ou ferramenta própria em Rust (spike no M0, critérios no ADR) |
| Imagem | Raiz imutável (erofs com dm-verity), UKI assinada, Secure Boot com chaves próprias, atualização A/B | `/var` e `/home` em LUKS2 + btrfs |
| Boot | Boot medido com TPM2, disco selado à medição | Reaproveita o que foi provado no Sprint 0 |
| Pacotes do sistema | Imagem inteira atualizada atomicamente; nada de gerenciador de pacotes mutável na raiz | |
| Ferramentas de desenvolvimento | Ambientes por projeto em um store endereçado por conteúdo (`/cloister/store`) | O projeto declara a toolchain; o sistema monta o ambiente exato |

## C0 — Fundação

- **Identidade**: cada pessoa, máquina, projeto, build e agente tem identidade criptográfica.
- **Criptografia**: tudo híbrido (clássico + pós-quântico). Detalhes em [04-seguranca-e-criptografia.md](04-seguranca-e-criptografia.md).
- **Cofre**: segredos ficam em um serviço do sistema, ligado ao TPM quando houver. Nunca em texto puro no disco.

## C1 — Autoridade

Um serviço em Rust (provisório: `cloisterd`) é o **corretor de capabilities**. Processos gerenciados são lançados sem acesso ambiente e recebem apenas o que foi concedido: uma pasta, um segredo, um destino de rede, um dispositivo.

Mecanismo sobre o Linux: namespaces, Landlock, seccomp, cgroups, eBPF LSM, passagem de descritores de arquivo como capabilities. Para código não confiável, microVM (KVM) como opção mais forte.

**Limite honesto**: o Linux continua sendo um kernel monolítico com grande superfície de ataque. Capabilities sobre o Linux reduzem muito o risco para a classe de ameaças que nos interessa (código de terceiros rodando na máquina do desenvolvedor), mas não equivalem às garantias de um micronúcleo verificado como o seL4. Reavaliar com dados no M3.

## C2 — Estado transacional

Operações sobre um projeto (instalar, rodar agente, migrar) executam como **transações**:

1. snapshot do estado do projeto (subvolumes btrfs, `reflink`);
2. execução em um fork copy-on-write;
3. diff do que mudou (arquivos, processos, serviços, rede);
4. **commit** ou **rollback** atômico.

**Limites honestos**:
- Efeitos externos (um `POST` para a internet, um e-mail enviado) **não se desfazem**. O sistema os previne por padrão (rede é uma capability) e os registra.
- Bancos de dados locais precisam de adaptadores (quiesce + snapshot do diretório de dados, ou dump transacional). Começaremos por SQLite e PostgreSQL.

## C3 — Proveniência

- Builds reprodutíveis do próprio sistema.
- Atestados (modelo do SLSA e do in-toto) para cada artefato; log de transparência local e público.
- Política: a imagem do sistema só executa o que tem atestado válido. Para código de projeto, a política é do projeto (padrão: avisar, configurável para bloquear).

## C4 — Causalidade

- Registro **append-only e encadeado por hash** de eventos (exec, arquivos, rede, concessões de capability) coletado via eBPF.
- Consulta: "o que tocou este arquivo?", "de onde veio esta conexão?", "o que mudou entre estes dois instantes?".
- Replay: processo único e determinístico com `rr`; execuções de projeto em ambiente determinístico. **Replay de sistema inteiro é pesquisa**, não promessa de 1.0.

## C5 — Agentes de IA

Um agente é um principal com:
- capabilities explícitas (pasta do fork, ferramentas, rede limitada);
- orçamento (tempo, comandos, tokens);
- fork do projeto (C2) e registro completo (C4);
- resultado entregue como diff para revisão humana.

O sistema não depende de um modelo específico. Integra por protocolo aberto (MCP e CLI).

## C6 — Experiência

Cloister Center (app), CLI, integração com editores, serviços locais por projeto (`projeto.localhost` com TLS), cache global deduplicado, gestão de frota para equipes.

## Mapa de requisitos

Cada dor de [01-problema.md](01-problema.md) tem uma camada responsável: cadeia de suprimentos → C1+C3; segredos → C0+C1; agentes → C1+C2+C4+C5; erros irreversíveis → C2; "na minha máquina funciona" → C0+C3 (store por projeto); opacidade → C4; atrito diário → C6.
