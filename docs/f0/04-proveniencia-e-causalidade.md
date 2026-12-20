# F0 · Relatório 04 — Proveniência e causalidade

> Estado: **rascunho 2**, 2026-12-20, com fontes primárias ([fontes.md](fontes.md)). Níveis: **A** primária lida · **B** secundária · **C** conhecimento prévio sem fonte.

## Parte A — Proveniência (C3)

### Pergunta
Que parte da proveniência já existe no ecossistema de pacotes e o que o sistema operacional precisa acrescentar?

### Achados

| Achado | Fonte | Nível |
|---|---|---|
| **SLSA (v1.1)**, trilha de build: L0 sem garantia, L1 a proveniência existe, L2 proveniência **assinada, gerada por plataforma de build hospedada**, L3 builds endurecidos. Verificar proveniência exige comparar a real com a **esperada** para o pacote | [slsa.dev](https://slsa.dev/spec/v1.1/levels) | **A** |
| **npm** oferece proveniência (declaração de origem e instruções de build) e atestados de publicação; assinados via **Sigstore** e registrados em livro de transparência público. **Limitação oficial:** só se publica com proveniência a partir de **CI em nuvem** (GitHub Actions, GitLab CI/CD) | [docs do npm](https://docs.npmjs.com/generating-provenance-statements) | **A** |
| **PyPI** adota **atestados** com in-toto e Sigstore (PEP 740), ligados à publicação confiável (*Trusted Publishing*) | [PEP 740](https://peps.python.org/pep-0740/), [docs do PyPI](https://docs.pypi.org/attestations/) | **A** |
| Em junho de 2026, pacotes **trojanizados foram publicados com proveniência SLSA válida**, a partir do pipeline legítimo, por meio de conta de funcionário comprometida | Unit 42 (relatório 01) | **A** (fornecedor) |
| Nível SLSA em que o npm se enquadra: um glossário de terceiros diz L2; a documentação do npm **não** declara nível | — | **C**, não verificado |
| Percentual de projetos com atestados no PyPI ("pouco mais de 5 % dos 360 mais baixados") | blog de lançamento, via resumo | **B**, **não conferido** na fonte; **datado** |

### Leitura

1. **Proveniência não é inocência.** O caso de junho prova com fonte primária: o atestado dizia a verdade (o pacote *foi* construído ali) e o pacote era malicioso. Portanto C3 é camada de **rastreabilidade**, não de defesa principal. Mantém-se a ordem C1 antes de C3.
2. O ecossistema constrói proveniência do lado do **publicador** e hoje depende de **CI em nuvem**. O sistema operacional atua no lado do **consumidor**: exigir e armazenar a verificação, comparar proveniência real com a esperada, observar comportamento (D03) e atestar os **próprios builds** locais (D11), que npm e PyPI hoje não atestam porque não vêm de CI em nuvem.
3. Isso dá a D11 um espaço próprio (builds locais e privados), a confirmar no relatório "o que já existe".

### Lacunas
Ler a especificação de requisitos do SLSA e o formato in-toto; **verificação offline** de atestado; política de "proveniência esperada".

---

## Parte B — Causalidade (C4)

### Pergunta
Qual o custo de registrar o que acontece (exec, arquivos, rede) com eBPF, e qual a utilidade do replay?

### Achados

| Achado | Fonte | Nível |
|---|---|---|
| **Tetragon 1.0:** o benchmark padrão usa **compilação do kernel** como carga (muitos processos e arquivos). O rastreio de **execução de processos** custou **1,68 %** de sobrecarga e **2,46 %** gravando todos os eventos de execução como JSON em disco | [Isovalent, Tetragon 1.0](https://isovalent.com/blog/post/tetragon-release-10) | **A** (dado **do fabricante**) |
| No mesmo texto, o benchmark de **monitoramento de arquivos** usa um filtro que **não casa com nenhuma atividade** da carga ("agulha no palheiro"), isto é, mede a capacidade de **descartar ruído**, não o custo de **registrar** milhões de eventos de arquivo | idem | **A** |
| **rr:** grava e reproduz execuções de forma determinística; "baixa sobrecarga, especialmente em cargas pouco paralelas"; grava cargas de múltiplos processos, até contêineres inteiros | [rr-project.org](https://rr-project.org/) | **A** (página inicial; **restrições de hardware** não estão nela) |
| Tracee: sem benchmark público de sobrecarga encontrado | — | **B** |
| Comparação independente (Falco, Tetragon, Tracee) em Kubernetes existe em artigo de 2025; **não lido** | SciTePress | **B** |

### Leitura
O número que citávamos (≤ 5 % de CPU) tem base **parcial**: a sobrecarga de ~2 % vale para **rastrear execuções** durante um build parecido com o nosso, **não** para registrar também arquivos e rede em volume. O custo do que **realmente** queremos (exec + arquivos + rede + concessões) é **desconhecido**, e o **volume de dados em disco** é o risco mais provável. O orçamento fica como **hipótese** até o spike da F1, que deve medir bytes por segundo e retenção, não só CPU. As restrições de hardware do `rr` (contadores de desempenho; comportamento em VMs) precisam de leitura da documentação técnica, não da página inicial.

### Lacunas
Resultados do artigo independente; custo de armazenamento; limites do `rr` em CPUs e VMs; formato do registro encadeado por hash.

---

## O que muda no plano

- D03 e D11 dependem de **verificação do lado do consumidor** e do que npm/PyPI **não** atestam (build local): requisitos de C3 incluem verificação offline.
- Spike causal da F1 mede **exec + arquivos + rede** juntos, com bytes por segundo e retenção.
- Replay de sistema inteiro continua sendo pesquisa.
