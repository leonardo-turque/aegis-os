# F0 · Relatório 03 — Sistemas imutáveis, transações e sistema de build

> Estado: **rascunho 1**, 2026-12-19. Confiança: **B** = resumo de fonte secundária; **C** = conhecimento prévio sem fonte nesta rodada.

## Perguntas

1. O que sistemas imutáveis e transacionais já provaram e onde falham?
2. Yocto/OpenEmbedded, Buildroot ou ferramenta própria: o que se sabe sobre **reprodutibilidade**?

## Sistemas imutáveis e transacionais

| Sistema | Lição para nós | Confiança |
|---|---|---|
| Chromium OS, Android (boot verificado, A/B) | Raiz somente leitura verificada com dm-verity e atualização A/B funcionam em escala de produto | C |
| Bottlerocket, Talos, Flatcar | Imagem única, sem gerenciador de pacotes mutável, API em vez de SSH: bom para servidores; para **estação de desenvolvimento** o trade-off é outro (o desenvolvedor precisa instalar coisas) | C |
| bootc / rpm-ostree (base do Sprint 0) | Imagem como contêiner OCI; descartada por ser derivada de distro | C |
| Nix e Guix | Store endereçado por conteúdo, ambientes exatos, rollback: base do D08. Custo: curva de aprendizado e fricção com software que assume FHS | C |
| btrfs/reflink | Snapshot e cópia barata de subvolumes: base de C2. Desempenho em projetos grandes e com bancos de dados precisa ser **medido** | C |

**Leitura:** a combinação "raiz imutável + store por projeto + snapshots do estado do projeto" existe em pedaços. O que ninguém parece ter feito é usá-la para **"transação de projeto" com diff e rollback inclusive de banco local**, que é o que C2 propõe. Isso é uma hipótese a verificar na pesquisa de mercado da F1, não um fato.

## Reprodutibilidade de builds

| Dado | Fonte | Confiança |
|---|---|---|
| O Debian mantém infraestrutura pública de verificação (reproduce.debian.net). Um guia de terceiros cita ~95 % dos pacotes reproduzíveis em amd64/arm64 em outubro de 2026, **não confirmado** na fonte primária | [reproducible-builds.org, relatórios](https://reproducible-builds.org/reports/2026-07/), [palestra sobre Debian](https://reproducible-builds.org/_lfs/presentations/2026-05-09-Reproducing-Debian-in-the-real-world/) | B/C |
| Arch Linux declarou 100 % e openSUSE 98,5 % (≈16 mil pacotes) no encontro de 2025, **autodeclarado** | [Resumo do encontro de 2025](https://reproducible-builds.org/events/vienna2025/agenda/project-updates/) | B |
| NixOS reporta reprodutibilidade das imagens de instalação (mínima e gráfica) | [reproducible.nixos.org](https://reproducible.nixos.org/) (via discussão) | C |
| Yocto: um contribuidor afirma que o núcleo é reproduzível por padrão, com critério mais estrito (arquiteturas de host, usuários e caminhos de build diferentes) | [LWN](https://lwn.net/Articles/681898) | B (afirmação de contribuidor) |
| Yocto gera SPDX, hashes e logs por pacote; Buildroot é reproduzível se versões e tarballs forem fixados, mas não gera metadados de proveniência nativamente | [Comparativo de 2026](https://proteanos.com/doc/buildroot-vs-yocto-2026) | **C+** (um único artigo secundário) |

**Leitura:** reprodutibilidade de distro inteira é **viável** (várias distros chegam perto de 100 %), mas é trabalho contínuo de manutenção. Entre Yocto e Buildroot, a evidência desta rodada **favorece Yocto em proveniência** (SPDX nativo) e **Buildroot em simplicidade**. Não há dado suficiente para decidir: a decisão sai do spike da F1 com **medição própria** (build duas vezes, duas máquinas, `diffoscope`).

## O que muda no plano

- Critério adicional de decisão do build: **metadados de proveniência nativos** (SBOM/atestado), além de reprodutibilidade, tempo e licença.
- Incluir na F1 um terceiro candidato com o mesmo teste: **Nix/Guix como ferramenta de build** da imagem (não como o sistema), já que reprodutibilidade é o forte deles.
- Documentar o custo de manutenção contínua: reprodutibilidade quebra a cada atualização de pacote e precisa de CI que a vigie.

## Lacunas

- Números primários de reprodutibilidade (Debian, NixOS).
- Medição de btrfs/reflink com projetos grandes e Postgres.
- Estudo de usuário: desenvolvedores toleram uma raiz imutável? (pesquisa)
