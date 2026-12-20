# F0 · Relatório 04 — Proveniência e causalidade

> Estado: **rascunho 1**, 2026-12-19. Confiança: **B** = resumo de fonte secundária; **C** = conhecimento prévio sem fonte nesta rodada.

## Parte A — Proveniência (C3)

### Pergunta
Que parte da proveniência já existe no ecossistema de pacotes e o que o sistema operacional precisa acrescentar?

### Achados

| Achado | Fonte | Confiança |
|---|---|---|
| PyPI oferece **atestados** baseados em Sigstore (PEP 740) e in-toto; ficam gerais (GA). Em um levantamento da época, pouco mais de 5 % dos 360 projetos mais baixados publicavam atestados (**número datado**) | [PyPI: atestados GA](https://blog.sigstore.dev/pypi-attestations-ga/), [docs do PyPI](https://docs.pypi.org/attestations/) | B |
| npm tem **proveniência** integrada e `npm audit signatures` para verificar; um glossário de terceiros classifica o nível como SLSA Build L2 (**não verificado** na fonte do SLSA) | [npm/provenance](https://github.com/npm/provenance), [Trail of Bits](https://blog.trailofbits.com/2024/10/01/securing-the-software-supply-chain-with-the-slsa-framework/) | B/C |
| SLSA v1.0 abandonou o nível 4 e a exigência de build hermético da versão 0.1. Versões posteriores: **a verificar na especificação** | [Socket](https://socket.dev/glossary/supply-chain-levels-for-software-artifacts.md) (única fonte) | C+ |
| Adoção de Sigstore em npm, PyPI e Kubernetes cresce, mas o nível de garantia varia | [InfoQ, 2025](https://www.infoq.com/news/2025/08/provenance) | B |
| **Atestado prova origem, não ausência de malícia**: os worms de 2026 usaram tokens legítimos roubados e publicaram pacotes com proveniência aparentemente válida (inferência a partir do relatório 01) | relatório 01 | B (inferência nossa) |

### Leitura
O ecossistema está construindo proveniência **do lado do publicador**. O sistema operacional pode agir do lado do **consumidor**: exigir verificação, guardar o que foi verificado, comparar com o comportamento observado (lockfile comportamental, D03) e atestar os **próprios builds** do desenvolvedor (D11). A proveniência sozinha **não** barra um publicador comprometido; por isso ela é uma camada, não a defesa principal. Isso reforça a ordem C1 antes de C3.

### Lacunas
Nível SLSA exato das versões atuais; forma de **verificar offline**; ler a especificação do SLSA e do in-toto na F1.

---

## Parte B — Causalidade (C4)

### Pergunta
Qual o custo de registrar o que acontece (exec, arquivos, rede) com eBPF, e qual a utilidade do replay?

### Achados

| Achado | Fonte | Confiança |
|---|---|---|
| Tetragon (Isovalent): o rastreio de execução de processos custou **1,68 %** de sobrecarga no lançamento da 1.0, e **2,46 %** gravando todos os eventos em JSON, em teste de pior caso **sem eventos suspeitos**, **dados do próprio fabricante** | [Isovalent, Tetragon 1.0](https://isovalent.com/blog/post/tetragon-release-10) | B |
| Tracee: sem benchmark público de sobrecarga encontrado; há discussões de usuários sobre como medir | [Tracee #3224](https://github.com/aquasecurity/tracee/discussions/3224) | B |
| Comparação independente (Falco, Tetragon, Tracee) em Kubernetes existe em artigo de 2025; resultados **não lidos** | [SciTePress, 2025](https://scitepress.org/publishedPapers/2025/142727/pdf/index.html) | B |
| `rr` (replay determinístico de processo único) e Pernosco: existem e são usados em depuração; custo de gravação e restrições de hardware conhecidos | — | **C** |

### Leitura
Coletar exec, arquivos e rede por eBPF tem custo **plausivelmente baixo** em carga típica, mas os números públicos são do fabricante, em cenário favorável. O orçamento de ≤ 5 % de CPU (doc 14) é uma **hipótese**. A carga relevante para nós (compilação com milhares de processos e arquivos) pode ser pior, e o **volume de dados em disco** é o custo mais provável. Precisa medir na F1 com `cargo build` e `npm install` grandes.

### Lacunas
Resultados do artigo independente; custo de armazenamento do registro; limites do `rr` em CPUs e VMs modernas (restrições de contadores de hardware); formato do registro encadeado por hash.

---

## O que muda no plano

- D03 e D11 dependem de **verificação do lado do consumidor**: incluir "verificação offline de atestado" nos requisitos de C3.
- Spike de registro causal na F1 mede **bytes por segundo** e **retenção**, não só CPU.
- Mantém-se a decisão: replay de sistema inteiro é pesquisa.
