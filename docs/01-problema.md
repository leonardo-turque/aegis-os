# O problema: dores do desenvolvedor que nenhum sistema resolve

## A premissa errada: autoridade ambiente

Nos sistemas Unix e Windows, um processo herda tudo o que o usuário pode. Chamamos isso de **autoridade ambiente**. Não há como um programa dizer "só quero ler esta pasta" e o sistema impor isso de forma geral; o padrão é "pode tudo", e restringir é exceção opcional.

Consequências para quem desenvolve software, todas conhecidas:

- **Cadeia de suprimentos.** Instalar uma dependência executa código de terceiros (scripts de instalação, `build.rs`, plugins de build). Incidentes documentados publicamente incluem `event-stream` (2018), `ua-parser-js` (2021) e a porta dos fundos no `xz-utils` (2024, CVE-2024-3094). Em todos, o código malicioso rodava com a autoridade do desenvolvedor ou do pipeline.
- **Segredos.** Tokens e chaves vivem em `.env`, `~/.aws`, `~/.ssh`, histórico do shell e variáveis de ambiente. Qualquer processo do usuário os lê.
- **Agentes de IA.** Ferramentas de código com agentes executam comandos com a autoridade total do desenvolvedor. A confiança é cega ou a aprovação é comando por comando (o que leva a cliques automáticos).
- **Erros irreversíveis.** `rm -rf`, `git reset --hard`, uma migração errada, uma limpeza de cache que apaga o que não devia.
- **"Na minha máquina funciona".** Versões de toolchain diferentes, ambiente não reproduzível, ferramentas que brigam entre si (nvm, pyenv, asdf, SDKMAN, rustup, Docker).
- **Opacidade.** "O que esse processo está fazendo?" exige strace, tcpdump e paciência.
- **Atrito diário.** Portas em conflito, certificados locais, serviços de apoio (Postgres, Redis) que sobem e descem na mão, caches que enchem o disco.

## Por que um aplicativo não resolve

Um aplicativo roda **dentro** do modelo defeituoso. Um cofre de segredos por cima do Linux continua sujeito a qualquer processo do mesmo usuário que consiga ler a memória dele ou o arquivo onde ele guarda dados. Um "gerenciador de ambientes" não impede que o `npm install` leia `~/.ssh`. Para mudar a regra é preciso mudar quem aplica a regra: o sistema operacional.

## Por que o Docker não é a resposta

O Docker resolve outro problema: empacotar e isolar a *execução* de uma aplicação. Ele não:

- protege a máquina durante `npm install`, `cargo build` ou `pip install` feitos no host;
- governa o que um agente de IA faz no seu projeto;
- oferece diff, commit e rollback do estado do projeto;
- registra o que um processo tocou, ou prova de onde veio um binário.

E o daemon do Docker tradicionalmente exige privilégio alto no host. Continuaremos suportando contêineres; só não é onde mora a nossa proposta.

## Por que não "uma distro configurada"

Dá para endurecer uma distro existente (SELinux, AppArmor, Flatpak, Podman). Fizemos isso no Sprint 0 (ver [05-ponto-de-partida.md](05-ponto-de-partida.md)). O limite: o modelo de dados do sistema continua sendo "usuário e processo", e cada camada de remendo precisa ser mantida contra o resto. Queremos um sistema cujo **modelo nativo** seja o projeto e a capability, e uma distro nossa é o único jeito de definir isso sem pedir licença.

## O que isso significa para o produto

Cada dor acima vira um requisito verificável em [03-arquitetura.md](03-arquitetura.md). Se a funcionalidade pode ser entregue por um app comum sem perder a garantia, ela não é o diferencial e não entra como prioridade.
