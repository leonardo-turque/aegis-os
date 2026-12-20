# Programa de apoio

Quem financia o AEGIS OS recebe reconhecimento e acesso. **Não recebe participação, retorno financeiro nem influência sobre decisões técnicas ou de segurança.**

## Níveis (proposta; valores e nomes editáveis em `site/src/data/support.ts`)

| Nível | Contribuição mínima (US$, única) | Reconhecimento e acesso |
|---|---:|---|
| **Doador** | 10 | Certificado de doador (digital, com número de verificação) |
| **Acesso Antecipado** | 50 | Certificado + acesso às compilações e recursos antes do lançamento público |
| **Embaixador** | 250 | Certificado + acesso antecipado + nome no Memorial de Embaixadores |
| **Embaixador Fundador** | 1.000 | Tudo acima + marca "Fundador" no memorial para quem contribuir antes da conclusão do M1 |

Contribuições maiores ou recorrentes, e patrocínio de empresas, são tratados à parte (ver [07-financiamento.md](07-financiamento.md)).

## Como funciona

0. Nos níveis fixos, o checkout soma 5% em uma linha separada ("Taxes and payment fees") para impostos e taxas da Stripe. Não conta para o nível. O link de valor livre não soma essa linha.

1. A pessoa contribui pela página de apoio do site (cartão, ou Pix no Brasil), via Stripe. O AEGIS OS não armazena dados de cartão.
2. O nível é definido pelo valor total contribuído (somas de contribuições contam).
3. O certificado é emitido com nome (ou pseudônimo), nível, data e identificador único verificável.
4. Quem escolhe aparecer, entra no Memorial de Embaixadores. **Aparecer é opcional**; sem consentimento não publicamos nome algum.
5. Acesso antecipado é liberado por convite no Discord e por canal de download autenticado, quando existirem as primeiras compilações (previsto para o M1).

## Termos resumidos (versão completa na página de termos do site)

- É uma **doação para o desenvolvimento do projeto**, não um investimento, não é compra de produto e não dá participação societária, lucro ou garantia de retorno.
- Os recursos são usados **exclusivamente** no desenvolvimento do AEGIS OS conforme o orçamento público e registrados em ledger público.
- Compilações de acesso antecipado são pré-lançamentos, **sem garantia**, e podem ter falhas, inclusive de segurança. Não use em máquina de produção.
- Prazos são estimativas. Se o cronograma mudar, comunicamos publicamente.
- Reembolso: a definir com a estrutura legal; até lá, contactar o projeto em até 14 dias da contribuição para análise.
- Dados pessoais: usados só para emitir certificado, contato e memorial, com consentimento.

> Os termos finais dependem de revisão jurídica (ver pontos em aberto em [07-financiamento.md](07-financiamento.md)). A página de apoio só aceita contribuições depois dessa revisão e da conta Stripe verificada.

## Certificado

O certificado é um documento digital (SVG/PDF) com marca da Caedral, nome, nível, data e código. O repositório inclui um gerador (`site/scripts/certificate.mjs`). A verificação pública por código é um item do M0/M1.
