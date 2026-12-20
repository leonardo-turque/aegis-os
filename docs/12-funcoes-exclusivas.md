# Funções para desenvolvedores

> Catálogo das funções que dão ao AEGIS OS um motivo de existir. Ordem e prazos seguem [10-plano-de-desenvolvimento.md](10-plano-de-desenvolvimento.md). Nomes de comandos são **provisórios**.

## Sobre "exclusivas"

Seria desonesto dizer que nenhuma peça abaixo existe em lugar nenhum. `rr` existe, Nix existe, ferramentas de sandbox existem, scanners de dependência existem. O que **não** existe, até onde pesquisamos, é tudo isso **no nível do sistema, integrado, ligado por padrão e sem configuração**. A promessa é a integração: um desenvolvedor que não escolhe, não configura e não esquece de ligar. A pesquisa de F0 confirma ou corrige esta afirmação com um levantamento público do que já existe, e qualquer item que se mostre já resolvido por uma ferramenta madura será reaproveitado, não refeito.

## Classificação

| Nível | Significado |
|---|---|
| **Núcleo** | Compromisso do 1.0. Entra nos critérios de saída |
| **Meta** | Perseguimos no 1.0; pode escorregar para depois sem bloquear o lançamento |
| **Pesquisa** | Sem promessa. Pode virar Meta com resultados; pode ser abandonada |

## O catálogo

| ID | Função | Nível | Camada | Fase |
|---|---|---|---|---|
| D01 | Cápsula de projeto | Núcleo | C1, C6 | F3 |
| D02 | Quarentena de dependências | Núcleo | C1, C2 | F3 |
| D03 | Lockfile comportamental | Meta | C3, C4 | F4–F5 |
| D04 | Broker de segredos | Núcleo | C0, C1 | F3 |
| D05 | Desfazer de projeto | Núcleo | C2 | F3 |
| D06 | `aegis why` | Núcleo | C4 | F4 |
| D07 | Reprodução local de falha de CI | Meta | C3, C4 | F4–F5 |
| D08 | Ambiente exato por projeto | Núcleo | C0, C2 | F3 |
| D09 | Agente como principal | Núcleo | C5 | F4 |
| D10 | Contenção por contaminação | Pesquisa | C5 | F4–F6 |
| D11 | Atestado do que você constrói | Núcleo | C3 | F4 |
| D12 | Inventário criptográfico e migração para PQC | Núcleo (inventário), Meta (assistente) | C3, C6 | F5 |
| D13 | Assinatura híbrida de commits e certificados locais | Meta | C0, C6 | F5 |
| D14 | Política de rede aprendida | Meta | C1, C4 | F4–F5 |
| D15 | Testes herméticos e caça a testes instáveis | Pesquisa | C2, C4 | F5+ |
| D16 | Ambientes descartáveis instantâneos | Meta | C1 | F3–F5 |
| D17 | Detecção de segredo em escrita | Meta | C1, C4 | F4–F5 |
| D18 | Onboarding de equipe e frota | Meta | C6 | F5, F8 |

## Mapa de dores

| Dor do desenvolvedor | Funções |
|---|---|
| Cadeia de suprimentos: `npm install`, `pip install`, build de terceiros rodando com todo o meu poder | D01, D02, D03, D14 |
| Segredos: chaves, tokens, `.env` ao alcance de qualquer processo | D04, D17 |
| Agentes de IA: confio, mas não posso verificar nem desfazer | D09, D10, D05 |
| Erros irreversíveis: apaguei, migrei, instalei, não dá para voltar | D05, D16 |
| "Na minha máquina funciona" | D08, D07 |
| Opacidade: não sei por que quebrou nem o que rodou | D06, D07, D03 |
| Proveniência: o que está em produção é mesmo o que eu construí? | D11 |
| Futuro quântico: meu código usa cripto que vai ficar fraca | D12, D13 |
| Atrito diário: configurar segurança toma tempo | D01, D08, D16, D18 |

---

## D01 — Cápsula de projeto

**Dor.** Segurança que depende de o desenvolvedor lembrar de configurar.
**O que faz.** Um arquivo `aegis.toml` no projeto declara toolchain, segredos que o projeto pode pedir, serviços, destinos de rede e nível de confiança. Entrar no projeto (`aegis enter` ou abrir no editor) monta exatamente essa cápsula; sair a desmonta. Fora dela, nada do projeto tem poder.
**Como se prova.** Teste: processo iniciado dentro da cápsula só enxerga o que o manifesto concede (suíte adversarial, 14).
**Limite.** O manifesto é código: um repositório hostil pode trazer um `aegis.toml` pedindo tudo. Por isso concessões acima do mínimo pedem **confirmação humana na primeira entrada** e mostram a diferença quando o manifesto muda.

## D02 — Quarentena de dependências

**Dor.** Scripts de instalação e de build de terceiros executam com seu poder.
**O que faz.** `npm install`, `pip install`, `cargo build` e similares rodam por padrão num fork do projeto, sem segredos e sem rede (exceto o registro do pacote), em microVM quando o risco pede. O sistema apresenta o **diff** do que a instalação fez (arquivos, processos, tentativas de rede) e só promove o resultado ao projeto real depois da aprovação, ou automaticamente quando o comportamento está dentro do esperado.
**Como se prova.** Suíte "dependência maliciosa": pacotes de teste que tentam ler `~/.ssh`, exfiltrar, persistir e escalar.
**Limite.** Código que passa na quarentena e depois se comporta mal em produção não é detectado aqui; para isso existem D03 e D11.

## D03 — Lockfile comportamental

**Dor.** O lockfile fixa a *versão*, não o *comportamento*. Uma atualização pode passar a abrir sockets, ler arquivos novos ou executar binários sem aviso.
**O que faz.** Além da versão e do hash, registra um **perfil de comportamento** observado na quarentena (arquivos tocados, comandos executados, destinos de rede, chamadas de sistema relevantes). Ao atualizar, mostra "esta versão agora faz conexão com X que a anterior não fazia".
**Como se prova.** Corpus de pacotes com mudança maliciosa de comportamento entre versões; taxa de detecção e de falso positivo publicadas.
**Limite.** Comportamento depende dos testes e do ambiente da coleta; código que se esconde na quarentena (ex.: espera de tempo) exige técnicas adicionais. Promete-se redução de risco e visibilidade, não detecção perfeita.

## D04 — Broker de segredos

**Dor.** Qualquer processo com acesso ao `.env` ou à variável de ambiente pode ler e vazar a chave.
**O que faz.** O processo nunca recebe o segredo. Ele recebe uma **capability** para usar o serviço (por exemplo "chamar a API X com a minha credencial"); o broker injeta a credencial na saída da rede, no destino concedido, e registra o uso. Chave de assinatura fica no cofre (TPM quando houver) e o processo pede a assinatura, não a chave.
**Como se prova.** Teste: código hostil lê memória, ambiente, arquivos e rede local procurando o segredo e não o encontra.
**Limite.** Quem tem a capability pode **usá-la** (por exemplo chamar a API). Mitigação: escopo de destino, orçamento e taxa, auditoria e revogação imediata. Não é possível proteger o uso legítimo do uso malicioso do mesmo poder.

## D05 — Desfazer de projeto

**Dor.** Operações irreversíveis: instalação que corrompe, migração que apaga, agente que reescreve tudo.
**O que faz.** Qualquer operação relevante pode rodar como **transação**: snapshot, execução em fork, diff e `commit`/`rollback`. Há também um "desfazer geral" por projeto com linha do tempo de pontos de restauração. Bancos SQLite e PostgreSQL entram via adaptadores.
**Como se prova.** Teste com injeção de falha em qualquer ponto; rollback devolve estado idêntico (hash).
**Limite.** Efeitos externos (e-mail enviado, requisição `POST`) não se desfazem; por isso a rede é uma capability e esses efeitos ficam bloqueados por padrão e registrados.

## D06 — `aegis why`

**Dor.** "Por que isso quebrou?" hoje exige adivinhar.
**O que faz.** Consulta o registro causal: "o que tocou este arquivo?", "de onde veio esta conexão?", "o que mudou entre estes dois instantes?", "qual comando criou este processo?". Responde com a cadeia de eventos e o commit relacionado. Replay de processo único com `rr`.
**Como se prova.** Conjunto de falhas semeadas com resposta conhecida.
**Limite.** Replay de sistema inteiro é pesquisa. Registro tem custo de disco; retenção configurável.

## D07 — Reprodução local de falha de CI

**Dor.** "Falhou no CI e passa na minha máquina."
**O que faz.** Cada execução de CI registra o hash do ambiente (D08) e as entradas. `aegis repro <execução>` recria localmente o mesmo ambiente e os mesmos comandos, e usa D06 para comparar.
**Limite.** Falhas por serviços externos, relógio ou concorrência não determinística podem não reproduzir; o sistema diz **quais** fontes de variação não conseguiu controlar.

## D08 — Ambiente exato por projeto

**Dor.** Versões de toolchain diferentes entre máquinas; instalação global que contamina.
**O que faz.** O projeto declara a toolchain; o sistema monta o ambiente exato a partir de um store endereçado por conteúdo, com cache global deduplicado. Sem instalação global mutável. Funciona offline depois da primeira vez.
**Como se prova.** Dois computadores diferentes produzem o mesmo hash de ambiente e o mesmo resultado de build.

## D09 — Agente como principal

**Dor.** Agentes de IA com acesso total ao projeto e à máquina.
**O que faz.** Um agente tem identidade, capabilities explícitas (pasta do fork, ferramentas, rede limitada), **orçamento** (tempo, comandos, tokens) e trabalha num **fork** do projeto. Entrega um diff para revisão, e cada trecho aponta **qual comando, prompt e arquivo de entrada o originou**. Sem dependência de um modelo: integração por MCP e CLI.
**Como se prova.** Suíte "agente hostil".
**Limite.** O sistema não impede que o agente gere código ruim; impede que ele aja além do concedido e permite desfazer.

## D10 — Contenção por contaminação

**Dor.** Injeção de prompt: o agente lê um texto hostil e passa a obedecer ao atacante.
**O que faz.** Quando o contexto do agente inclui conteúdo não confiável (página web, issue de terceiros, arquivo baixado), o sistema **rebaixa automaticamente** as capabilities dele: sem rede aberta, sem escrita fora do fork, ações de alto impacto exigem aprovação humana. A "contaminação" é rastreada e visível.
**Status.** **Pesquisa.** O rastreamento do que contaminou o contexto de um modelo é um problema aberto; vamos medir o que é viável e publicar.

## D11 — Atestado do que você constrói

**Dor.** "O que está em produção é mesmo o que saiu do meu build?"
**O que faz.** Builds locais e de CI geram atestado (SLSA/in-toto) assinado com identidade híbrida PQC; o sistema pode exigir atestado válido antes de rodar o artefato; verificação em produção compara com o que foi construído. SBOM automática.
**Limite.** Atestado prova origem e processo, não que o código seja livre de defeitos.

## D12 — Inventário criptográfico e migração para PQC

**Dor.** Ninguém sabe onde o projeto usa RSA, ECDH ou algoritmos já fracos, e a migração para PQC é inevitável.
**O que faz.** Varredura do projeto e das dependências que gera uma **CBOM** (lista de uso de criptografia): algoritmo, tamanho, onde, por quê importa (confidencialidade de longo prazo ou assinatura). Relatório de risco quântico e, na versão Meta, um assistente que sugere troca por equivalente híbrido e testa o resultado.
**Limite.** Análise estática não vê tudo (chamadas dinâmicas, bibliotecas nativas). O relatório diz o que **não** conseguiu inspecionar.

## D13 — Assinatura híbrida de commits e certificados locais

**Dor.** Assinaturas e certificados de desenvolvimento são clássicos e vão envelhecer.
**O que faz.** Assinatura de commits e tags com ML-DSA + Ed25519 (composta), certificados de `projeto.localhost` com suíte TLS híbrida (X25519+ML-KEM), chaves no cofre do sistema.
**Status.** Meta. **Atualização da F0:** o OpenSSH 10.6 já traz assinatura híbrida pós-quântica (`ssh-mldsa44-ed25519`) e o git assina commits por SSH; **testado na F0** ([experimento E1](f0/experimentos.md): o `ssh-keygen` do 10.6 gera, assina, verifica, emite certificado e assina commit do git), D13 passa a **integrar o que existe**, sem formato próprio. Custo medido: assinatura de ≈ 5,4 KB e commit assinado ≈ 11× maior; falta testar GitHub/GitLab, `ssh-agent` e build com OpenSSL. O conjunto de parâmetros é ML-DSA-44, abaixo do ML-DSA-65 do nosso plano: aceitável para assinatura de vida curta, a decidir no ADR de criptografia. Para formatos sem suporte, a proposta anterior (formato com agilidade de algoritmo e contribuição a projetos de origem) continua como plano B.

## D14 — Política de rede aprendida

**Dor.** Listas de permissão de rede dão trabalho; sem elas tudo sai.
**O que faz.** Em **modo de aprendizado** o sistema observa os destinos que o projeto usa e propõe uma política (domínios, portas) para aprovação. Depois, o resto é bloqueado e registrado.
**Limite.** O aprendizado só cobre o que foi exercitado; o desenvolvedor revisa a proposta.

## D15 — Testes herméticos e caça a testes instáveis

**Dor.** Testes instáveis consomem tempo e confiança.
**O que faz (hipótese).** Rodar testes em ambiente com relógio, aleatoriedade e rede controlados e gravados, repetir falhas com o mesmo estado e indicar a fonte da variação.
**Status.** **Pesquisa.** Valor e viabilidade avaliados em F5 com testes reais de projetos abertos.

## D16 — Ambientes descartáveis instantâneos

**Dor.** Testar algo perigoso ou estranho sem sujar a máquina.
**O que faz.** `aegis scratch` abre um ambiente descartável (microVM com snapshot) em pouco tempo (meta provisória: menos de 1 s, a confirmar na F1) com o projeto copiado em copy-on-write.

## D17 — Detecção de segredo em escrita

**Dor.** Segredo que vai parar em arquivo, log ou commit.
**O que faz.** O sistema reconhece padrões de segredo e segredos conhecidos do cofre quando são escritos em arquivos, logs e na área de preparação do git, alerta e bloqueia o commit conforme política.
**Limite.** Detecção por padrão tem falsos positivos e negativos; segredo conhecido do cofre é detectado com mais certeza.

## D18 — Onboarding de equipe e frota

**Dor.** Dias para montar a máquina de um novo colega.
**O que faz.** `git clone` do projeto traz o manifesto, o ambiente exato e a política da equipe; novo desenvolvedor produtivo em minutos. Gestão de frota com política compartilhada e relatórios.

---

## Regras para entrar no catálogo

1. Ligada a uma dor ranqueada na pesquisa da F0.
2. Com teste que prove o benefício e outro que mostre o limite.
3. Com limite honesto escrito.
4. Sem exigir que o desenvolvedor configure segurança para começar.
5. Se existir ferramenta madura que já resolve, **integrar**, não reescrever.
