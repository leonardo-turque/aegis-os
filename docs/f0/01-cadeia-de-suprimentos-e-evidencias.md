# F0 · Relatório 01 — Evidências da dor: cadeia de suprimentos e segredos

> Estado: **rascunho 1**, 2026-12-19. Primeira passada com pesquisa na web; **leitura de fontes primárias e revisão por pares pendentes** (ver [README da F0](README.md)). Confiança das fontes: **B** = fonte secundária lida por resumo; **C** = conhecimento prévio, sem fonte nesta rodada.

## Pergunta

A dor central do AEGIS OS ("todo programa roda com a autoridade inteira de quem o executa") é real, frequente e cara o bastante para justificar um sistema operacional? Ou é um problema que ferramentas atuais já resolvem?

## O que encontramos

| Achado | Fonte | Confiança |
|---|---|---|
| Em 2026 há relatos de uma sequência de **worms que se propagam por pacotes npm** (família Shai-Hulud e sucessoras), que roubam tokens do npm e do GitHub, chaves de nuvem e chaves SSH, e usam esses tokens para republicar pacotes legítimos infectados | [Unit 42, monitoramento de ataques npm](https://unit42.paloaltonetworks.com/monitoring-npm-supply-chain-attacks/), [The Hacker News](https://thehackernews.com/2026/04/self-propagating-supply-chain-worm.html), [Unit 42, ChainDrop](https://unit42.paloaltonetworks.com/chaindrop-npm-worm-analysis/) | B |
| Um desses relatos fala em mais de 400 pacotes infectados, baixados centenas de milhões de vezes por semana; outro, em pacote de ferramenta de linha de comando de gerenciador de senhas comprometido | idem | B, **datas e atribuição contestadas nas próprias fontes** |
| O vetor inicial incluiu **pipelines de CI** (GitHub Actions) e o roubo de credenciais de estações de desenvolvedores | idem | B |
| Redução de confiança dos desenvolvedores nas ferramentas de IA: 46 % não confiam na precisão (31 % no ano anterior); 81 % relatam preocupações de segurança e privacidade com agentes | [Stack Overflow, pesquisa de 2025](https://stackoverflow.co/company/press/archive/stack-overflow-2025-developer-survey/) | B (números divergem entre veículos; conferir na pesquisa original) |
| Uso diário de agentes no trabalho ainda é minoria (a página da pesquisa traz 14,1 %; a imprensa cita 31 % em algum fluxo) | [Stack Overflow, resultados](https://survey.stackoverflow.co/2025/) | B, **fontes conflitantes** |

## O que isso confirma

1. O padrão de ataque que motiva o AEGIS OS (código de terceiros executando na máquina ou no CI, roubando credenciais **e usando-as para se propagar**) é documentado e recorrente.
2. O que o atacante procura é exatamente o que a camada C1 e o broker de segredos (D04) retiram do alcance: tokens, chaves SSH, credenciais de nuvem, segredos de CI.
3. A dor de agentes de IA é de **confiança e segurança**, não só de qualidade: justifica C5 como prioridade, mas o uso diário ainda é minoritário, o que é uma oportunidade de entrada e um risco de mercado ("tamanho do público em 2028").

## O que isso **não** confirma

- Que desenvolvedores estão dispostos a **trocar de sistema operacional** por isso. Essa é a pergunta principal da pesquisa com desenvolvedores (ver [instrumentos](pesquisa/)).
- Que a quarentena de dependências (D02) detectaria esses worms: depende de o payload executar no `postinstall` e de o ambiente de teste ser indistinguível. A suíte "dependência maliciosa" (ST-DEP) deve incluir réplicas **inofensivas** do comportamento descrito.

## Lacunas para a F1

- Ler os relatórios primários (Unit 42 e outros) e extrair **técnicas** (onde o código lê credenciais, como exfiltra, como persiste) para montar o corpus de teste.
- Levantar o que **já** bloqueia parte disso hoje (por exemplo, npm com scripts de instalação desativados por padrão, publicação confiável com atestado) e medir o que sobra para o sistema operacional resolver.
