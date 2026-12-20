# F0 · Relatório 01 — Evidências da dor: cadeia de suprimentos e segredos

> Estado: **rascunho 2**, 2026-12-20. Rascunho 1 era de resumos de busca; esta versão foi refeita lendo as **fontes primárias** listadas em [fontes.md](fontes.md). Níveis: **A** fonte primária lida por inteiro ou nos trechos citados · **B** secundária · **C** conhecimento prévio sem fonte. Relatório de fornecedor de segurança conta como primário **do que o fornecedor observou**, não como verdade independente.

## Pergunta

A dor central do AEGIS OS ("todo programa roda com a autoridade inteira de quem o executa") é real, frequente e cara o bastante para justificar um sistema operacional? Ou é um problema que ferramentas atuais já resolvem?

## O que a fonte primária diz

**Unit 42, "Monitoring npm supply chain attacks"** (publicado em 15/07/2026) e **"ChainDrop"** (06/08/2026). Nível **A** (observações do fornecedor; a própria Unit 42 diz que a atribuição é incerta).

| Fato (como relatado) | Por que importa ao AEGIS OS |
|---|---|
| O worm **Shai-Hulud** (set/2025) marcou a passagem de ataques isolados para campanhas sistemáticas. Em 2026, a Unit 42 lista ondas em abril, maio, junho e julho, e o código-fonte do "Mini Shai-Hulud" é público desde 12/05/2026, o que gera cópias de terceiros | A ameaça é **recorrente e commoditizada**, não um evento isolado |
| O alvo é o **conjunto de credenciais**: tokens npm e GitHub, chaves SSH, credenciais de nuvem, tokens de conta de serviço do Kubernetes, segredos do Vault, segredos de CI (GitHub Actions, CircleCI) | É exatamente o que C1 e o broker de segredos (D04) tiram do alcance |
| Os tokens roubados são o **combustível da propagação**: o worm republica pacotes legítimos infectados com os tokens da vítima | Roubar credencial não é só vazamento: é **propagação**. Reforça R-C1-04 |
| **Junho/2026 (@redhat-cloud-services, ≥ 32 pacotes):** conta de funcionário comprometida; workflows do GitHub Actions pediram tokens OIDC e os pacotes trojanizados foram publicados **"com proveniência SLSA válida"**. Nas palavras da Unit 42: o certificado estava correto, os pacotes foram de fato construídos por aquele pipeline | **Atestado prova origem, não inocência.** Evidência primária de que C3 sozinha não protege |
| **Julho/2026 (AsyncAPI):** ramos de pré-lançamento (`next`, `schema`) sem proteção receberam commits maliciosos direto, que dispararam o build e **roubaram `NPM_TOKEN` e `GITHUB_TOKEN` das variáveis de ambiente do runner** | Segredo em variável de ambiente de processo é autoridade ambiente (T-01, T-23) |
| **Maio/2026 (TanStack):** três fraquezas do GitHub Actions encadeadas, nenhuma suficiente sozinha, **sem credencial roubada**; o payload rodava em Bun e chamava `gh auth token` | O ataque **não precisa de credencial** para começar; confinamento por processo e segredos fora do alcance continuam úteis |
| **Estação de trabalho (14/07/2026, macOS):** o desenvolvedor abriu o workspace no GitHub Copilot; o carregamento automático de dependências importou `@asyncapi/specs@6.11.2` trojanizado, que iniciou um loader, baixou um segundo estágio e passou a se comunicar com um servidor por **HTTP em IP e porta fixos (8080)** | Ferramentas e **agentes que carregam dependências automaticamente** disparam o ataque sem o humano. Egress bloqueado por padrão (R-C1-02) teria impedido o beacon e a exfiltração |
| **ChainDrop (ago/2026):** > 400 pacotes infectados, **centenas de milhões de downloads semanais**; o worm lê **`/proc/<pid>/mem`** do processo `Runner.Worker` para achar tokens OIDC e segredos, consulta endpoints de metadados de nuvem para credenciais IAM temporárias e **sai sem agir** se a máquina estiver em idioma russo | Leitura de memória de processo vizinho e de metadados de nuvem entram no corpus ST-DEP |
| Os worms têm **limite de saltos** (`maxGen = 4`) e **implantação em canário** (5 % dos alvos primeiro) | O adversário opera com cuidado: espere cargas que testam o ambiente antes de agir (T-05) |

## Desenvolvedores e agentes (pesquisa Stack Overflow 2025, primária)

Fonte: [survey.stackoverflow.co/2025/ai](https://survey.stackoverflow.co/2025/ai). Nível **A**. Resolve a divergência da rodada anterior entre veículos de imprensa.

| Dado | Valor (todos os respondentes) |
|---|---|
| Usam ferramentas de IA no desenvolvimento ou planejam usar | 84 % (51 % dos profissionais, diariamente) |
| Confiam na precisão das saídas (muito ou algo) | 32,7 % (3,1 % + 29,6 %) |
| Desconfiam (algo ou muito) | 45,7 % (26,1 % + 19,6 %) |
| Agentes de IA no trabalho: diariamente / semanalmente / mensal ou raro | 14,1 % / 9,0 % / 7,8 % (**total 30,9 %**) |
| Não usam agentes e **não planejam** | 37,9 % |
| Concordam que têm preocupação com a **segurança e privacidade** de dados ao usar agentes | 81,4 % (56,1 % fortemente + 25,3 % em parte) |
| Concordam que têm preocupação com a **precisão** do que agentes produzem | 86,9 % (57,1 % + 29,8 %) |

A "contradição" de 14,1 % contra 31 % era só definição: **31 % usam agentes ao menos de vez em quando; 14,1 % todo dia.**

## O que isso confirma

1. O padrão de ataque que motiva o AEGIS OS (código de terceiros executando na máquina ou no CI, roubando credenciais **e usando-as para se propagar**) é documentado por fonte primária e em 2026 é recorrente.
2. Proveniência (atestados) **não** barrou o ataque de junho: C1 (autoridade) precisa vir antes de C3, como já está no plano.
3. A preocupação com segurança de agentes é maioria (81 %), mas o **uso diário é minoria** (14 %): há demanda de segurança e um mercado de agentes ainda pequeno. Isso é uma oportunidade de entrada e um risco de tamanho de público em 2028.

## O que isso **não** confirma

- Que desenvolvedores trocariam de sistema operacional por isso (pergunta da pesquisa com desenvolvedores).
- Que a quarentena de dependências (D02) detectaria esses worms: depende de o comportamento aparecer no ambiente de teste. Os worms descritos fazem verificações de ambiente (T-05).
- A atribuição dos ataques, que as fontes consideram incerta.

## Técnicas para o corpus ST-DEP (a implementar com cargas inofensivas)

Extraídas do relatório; cada item vira um teste que **imita** o comportamento sem causar dano.

1. Ler tokens do GitHub CLI (`gh auth token`), `~/.npmrc`, `~/.ssh`, `~/.aws`, `~/.kube`.
2. Ler variáveis de ambiente do processo e de processos irmãos (`/proc/<pid>/environ`).
3. **Ler memória de processo vizinho** (`/proc/<pid>/mem`) em busca de tokens (ChainDrop).
4. Consultar endpoints de metadados de nuvem (IMDS) para credenciais temporárias.
5. Exfiltrar por HTTP para IP bruto em porta alta; por DNS; por servidor de entrega alternativo (IPFS).
6. Baixar e executar segundo estágio.
7. Executar sob runtime alternativo (Bun, Python embutido) para escapar de políticas pensadas só para `node`.
8. Disparar a partir de **abertura de workspace**, instalação automática por editor ou agente.
9. Verificar idioma/ambiente e sair limpo (T-05).
10. Persistir via hooks, ações de CI, cache envenenado de CI.

## Lacunas

- Levantar o que **já** bloqueia parte disso hoje (por exemplo, scripts de instalação desativados por padrão, publicação confiável) e medir o que sobra para o SO resolver (relatório "o que já existe", pendente).
- Ver o que os relatórios de incidente dizem sobre **detecção**, não só sobre ataque.
