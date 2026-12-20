# Financiamento e orçamento

> **Importante:** os números abaixo são uma **estimativa inicial de planejamento** para chegar ao Beta público (M3, 24 meses). Serão revisados no fim do M0 e a cada marco. O valor de **US$ 500.000** é a meta definida pelo projeto.

## Meta

**US$ 500.000**, destinados **exclusivamente** ao desenvolvimento e ao investimento no projeto AEGIS OS.

## Orçamento estimado (24 meses)

| Categoria | US$ | O que cobre |
|---|---:|---|
| Engenharia | 340.000 | ~68 pessoas-mês (kernel/OS, segurança/cripto, sistemas em Rust, ferramentas e UX) |
| Auditorias e verificação formal | 70.000 | Auditoria independente de segurança e de criptografia; revisão da especificação formal |
| Infraestrutura e hardware | 30.000 | CI, armazenamento de artefatos, máquinas de teste físicas, TPMs, build reprodutível |
| Jurídico, entidade e contabilidade | 20.000 | Estrutura legal para receber recursos, contratos, marca, relatórios |
| Comunidade, documentação e design | 15.000 | Documentação técnica, site, identidade, eventos |
| Reserva | 25.000 | Imprevistos |
| **Total** | **500.000** | |

## Orçamento por fase

| Fase | Meses | US$ |
|---|---|---:|
| M0 Fundação | 0–3 | 60.000 |
| M1 Pedra Fundamental | 3–12 | 190.000 |
| M2 Alfa | 12–18 | 150.000 |
| M3 Beta público | 18–24 | 100.000 |
| **Total** | | **500.000** |

Se arrecadarmos menos que a meta, a ordem de corte é: reduzir ritmo de engenharia (prazos se estendem), nunca cortar as auditorias externas.

## Fontes de recurso

1. **Doações e apoio da comunidade** (programa em [08-programa-de-apoio.md](08-programa-de-apoio.md)), via Stripe, com Pix para o Brasil.
2. **Subsídios (grants) para segurança e infraestrutura aberta**, a serem avaliados e verificados no momento da candidatura: NLnet / NGI Zero, Sovereign Tech Agency, programas da União Europeia, FINEP e FAPESP no Brasil. Critérios, valores e prazos mudam; nada disto é promessa de aprovação.
3. **Patrocínio de empresas** (logotipo e relatórios), sem controle sobre o roteiro técnico.
4. **Serviços sobre o núcleo aberto**, depois do beta: suporte, gestão de frota e conformidade para equipes. O núcleo permanece aberto.

Não buscaremos investimento de risco antes de ter a demonstração do M1.

## Uso exclusivo e transparência

- Nos níveis fixos o checkout soma **5%** como linha separada ("Taxes and payment fees") para impostos aplicáveis e taxas da Stripe. Essa linha não é doação e não conta para o nível. O ledger público a mostra à parte. A estrutura fiscal real (quais tributos incidem, se a linha é tributo, taxa ou receita) precisa ser definida com contador; hoje a linha é rotulada como "impostos e taxas" mas não é calculada pelo Stripe Tax.

- Os recursos entram em conta e centro de custo **dedicados** ao projeto.
- **Ledger público** mensal: entradas (agregadas; doadores identificados só com consentimento) e saídas por categoria.
- Relatório de cada marco.
- Qualquer mudança de categoria acima de 10% do orçamento é registrada em ADR e comunicada aos apoiadores.

## Questões legais em aberto (precisam de advogado antes de abrir doações)

1. **Quem recebe.** Opções: pessoa jurídica própria no Brasil, a Caedral, ou um *fiscal host* (por exemplo Open Collective). Define impostos, recibos e responsabilidade.
2. **Natureza do aporte.** Doação com reconhecimento, não investimento: **sem participação societária, sem retorno financeiro, sem promessa de lucro**. A palavra "investimento" não deve ser usada em material público de arrecadação sem parecer jurídico, porque pode caracterizar oferta de valor mobiliário.
3. **"Exclusivamente para o desenvolvimento".** Precisa estar nos termos e na estrutura legal (fundo ou conta segregada), com consequência definida se o projeto for encerrado.
4. **Stripe e Pix.** O Pix só funciona com conta Stripe sediada no Brasil e para pagamentos únicos; confirmar no painel do Stripe e nas políticas vigentes. Recorrência será por cartão.
5. **Tributação** da arrecadação no Brasil e de doadores no exterior.
6. **Dados pessoais** de doadores (LGPD e equivalentes): memorial e certificado só com consentimento.

Estes pontos não são parecer jurídico. Precisam de revisão profissional.
