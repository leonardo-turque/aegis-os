# F0 · Relatório 03 — Sistemas imutáveis, transações e sistema de build

> Estado: **rascunho 2**, 2026-12-20, com fontes primárias onde foi possível ([fontes.md](fontes.md)). Níveis: **A** primária lida · **B** secundária · **C** conhecimento prévio sem fonte.

## Perguntas

1. O que sistemas imutáveis e transacionais já provaram e onde falham?
2. Yocto/OpenEmbedded, Buildroot ou ferramenta própria: o que se sabe sobre **reprodutibilidade**?

## Sistemas imutáveis e transacionais (nível C, sem leitura primária ainda)

| Sistema | Lição para nós |
|---|---|
| Chromium OS, Android (boot verificado, A/B) | Raiz somente leitura verificada com dm-verity e atualização A/B funcionam em escala de produto |
| Bottlerocket, Talos, Flatcar | Imagem única, sem gerenciador de pacotes mutável: bom para servidores; para **estação de desenvolvimento** o trade-off é outro |
| bootc / rpm-ostree (Sprint 0) | Imagem como contêiner OCI; descartada por derivar de distro |
| Nix e Guix | Store imutável (por padrão endereçado pela **entrada**: hash do grafo de construção; endereçamento por conteúdo é alternativa, ver [09](09-sistemas-de-referencia.md)), ambientes exatos, rollback: base do D08. Custo: curva de aprendizado e fricção com software que assume FHS |
| btrfs/reflink | Snapshot e cópia barata de subvolumes: base de C2. Desempenho em projetos grandes e com bancos precisa ser **medido** |

**Hipótese a verificar:** a combinação "raiz imutável + store por projeto + snapshots do estado" existe em pedaços; "transação de projeto" com diff e rollback **inclusive de banco local** pode não existir pronta. Só o relatório "o que já existe" confirma.

## Reprodutibilidade de builds

### Yocto (documentação oficial, nível A)

O Yocto define reprodutibilidade assim: dada a mesma configuração de entrada, a saída binária é igual **quando quer que seja construída (agora ou daqui a 5 anos), em qualquer caminho do sistema de arquivos e em qualquer distro e ferramentas do host**. Segundo a documentação, isso vale **"até o nível binário, incluindo timestamps", desde a versão 3.1 (dunfell)**. O projeto se alinha ao reproducible-builds.org e cita o motivo de segurança (detectar mudanças indevidas) e o benefício de atualização (rebuild muda só o que foi alterado).

### Buildroot (manual oficial, nível A, e comparativo secundário, nível C)

- O manual descreve estratégia para **guardar a configuração do projeto de forma a reconstruir a mesma imagem** mesmo após `make clean`, e discute reprodutibilidade de **tarballs de código-fonte** (não gera tarballs reproduzíveis quando o código vem de CVS ou Mercurial; os hashes não são verificados nesses casos). A seção de migração de 2024.05 diz que os tarballs gerados localmente ficaram "ainda mais reproduzíveis".
- Que o Buildroot "não produz metadados de proveniência nativamente" veio de **um único artigo comparativo** (nível C). **Não achamos isso no manual.** Fica como não verificado.
- Que o Yocto gera SPDX nativamente também veio desse artigo e **não foi confirmado** na página de reprodutibilidade lida (a página não trata de SPDX).

### Debian, NixOS e outros

- **Debian:** a página `reproduce.debian.net` (primária) descreve o método: reconstrução bit a bit de cada pacote binário do arquivo a partir do `.buildinfo` original, com `rebuilderd`, `debrebuild`, `mmdebstrap` e `sbuild` dentro de um *user namespace*. A **porcentagem atual** é um gráfico dinâmico que **não** conseguimos extrair; o "≈ 95 %" que apareceu na busca vinha de um guia de terceiros e continua **não verificado**. Não o usaremos.
- **Arch (100 %) e openSUSE (98,5 %):** autodeclarados no encontro de 2025, segundo resumo (nível B).
- **NixOS:** reporta reprodutibilidade das imagens de instalação (nível C).

**Leitura:** reprodutibilidade de uma distro inteira é **viável e institucionalizada** (infraestrutura de reconstrução independente existe e é mantida), mas é trabalho contínuo. O Yocto afirma em sua documentação oficial reprodutibilidade forte e estrita; isso **qualifica** o Yocto como candidato sério. **Nenhum dado primário desta rodada permite decidir** entre Yocto, Buildroot e Nix/Guix: a decisão sai do spike da F1, com **medição própria** (duas máquinas, `diffoscope`).

## O que muda no plano

- Critério adicional de decisão do build: **metadados de proveniência** (SBOM/atestado), além de reprodutibilidade, tempo de build e licença, **medidos no spike**, não presumidos.
- Incluir na F1 **Nix/Guix como ferramenta de build** da imagem (não como o sistema).
- Infraestrutura de reconstrução independente (nos moldes do Debian) entra em C3 como requisito de processo.
- Custo de manutenção contínua da reprodutibilidade: CI que a vigie a cada atualização.

## Lacunas

- Números primários de reprodutibilidade (Debian, NixOS).
- Medição de btrfs/reflink com projetos grandes e Postgres.
- Estudo de usuário: desenvolvedores toleram raiz imutável? (pesquisa)
- Leitura primária dos sistemas imutáveis da tabela.
