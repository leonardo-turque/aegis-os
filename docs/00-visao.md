# AEGIS OS — Visão

> Estado do documento: rascunho 1, 2026-12-19. Tudo aqui é proposta até ser aceito em ADR.

## Em uma frase

**AEGIS OS é uma distribuição Linux própria, construída desde o kernel, em que você pode dar poder a um código em que não confia sem arriscar nada, e desfazer o que ele fez.**

## O que é

Uma *master distro*: não é derivada de Fedora, Debian, Ubuntu nem Arch. Usamos o kernel Linux (kernel.org) e montamos o espaço de usuário, o sistema de build, a imagem, o instalador e as atualizações por conta própria. A razão não é vaidade. É que as garantias que queremos (sem autoridade ambiente, estado transacional, proveniência de tudo que executa) precisam estar na base, e não dá para colocá-las por cima de uma distro que foi construída com a premissa oposta.

## O problema central

Todo sistema operacional popular nasceu com a premissa de que **o programa roda com a autoridade inteira de quem o executa**. Um `npm install`, um build, um PDF, um agente de IA: todos herdam acesso à sua chave SSH, aos seus tokens, ao seu navegador e ao seu código. Sandbox, antivírus e Docker são remendos por cima dessa premissa. Docker, em particular, isola a *produção*; ele não protege a máquina onde o desenvolvedor escreve, instala e executa código de terceiros todos os dias.

Detalhes em [01-problema.md](01-problema.md).

## A tese

Um SO em que toda ação é **atribuível, transacional, reversível e reproduzível**. Cinco pilares, todos no nível do sistema (não de aplicativo):

1. **Sem autoridade ambiente.** Nenhum processo gerenciado tem poder por padrão. Poderes são concedidos de forma explícita, restrita e revogável (modelo de capabilities).
2. **A máquina é transacional.** Instalar, rodar um agente, migrar um banco: tudo vira transação sobre o estado do projeto, com diff, commit e rollback.
3. **Causalidade e viagem no tempo.** O sistema registra o que aconteceu e responde "por que isso quebrou". Falhas são reproduzíveis.
4. **Proveniência obrigatória.** O que roda tem origem verificável: build reprodutível, assinatura e cadeia de custódia.
5. **Agentes de IA como cidadãos de primeira classe.** Um agente é um principal com capabilities, orçamento e auditoria, trabalhando numa cópia do projeto; você faz merge do resultado.

E, como fundação de tudo, **criptografia pós-quântica híbrida** para identidade, assinatura e atualização.

## O projeto como unidade

O Linux conhece usuário e processo. O AEGIS OS conhece **projeto**: um conjunto declarado de toolchain, segredos, serviços, política de rede, histórico de estado e nível de confiança. Entrar em um projeto é entrar nesse conjunto; sair é sair dele.

## Para quem

Prioridade 1: o desenvolvedor que instala dependências de terceiros todos os dias e já usa (ou vai usar) agentes de IA no código. Depois, equipes de engenharia que precisam de governança sobre isso. Depois, empresas com requisitos de conformidade.

## Critérios de sucesso do 1.0

Medidos, não declarados:

- Um projeto real (Rust, Node, Python ou Java) roda do `git clone` ao deploy dentro do AEGIS OS sem o desenvolvedor tocar em configuração de segurança.
- Uma dependência maliciosa de teste (instalada de propósito) **não** consegue ler `~/.ssh` nem exfiltrar por rede; o painel mostra a tentativa.
- Um agente de IA reescreve um projeto, instala dependências e altera um banco local; o desenvolvedor vê o diff e desfaz tudo com um comando.
- A imagem do sistema é reconstruída bit a bit por terceiros a partir do código-fonte.
- Auditoria de segurança independente concluída e **publicada**, inclusive o que não foi coberto.
- Uso diário pelo próprio time durante pelo menos 6 meses.

## O que não prometemos

- **Segurança infalível.** Não existe. Prometemos segurança *verificável*: dizemos o que provamos, o que testamos e o que não cobrimos. Ver [04-seguranca-e-criptografia.md](04-seguranca-e-criptografia.md).
- **Substituir o Docker, o Kubernetes ou o Nix.** Eles continuam rodando por cima. Nosso nível é outro: a máquina do desenvolvedor.
- **Cobrir todo hardware no 1.0.** Começamos por um conjunto pequeno e declarado de máquinas x86-64.
- **Prazos independentes de financiamento.** Ver [06-roadmap.md](06-roadmap.md) e [07-financiamento.md](07-financiamento.md).
