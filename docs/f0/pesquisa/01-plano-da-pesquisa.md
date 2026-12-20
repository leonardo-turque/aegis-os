# Pesquisa com desenvolvedores — plano

> Estado: **instrumentos prontos; coleta não iniciada**. Sem respostas reais, não há resultado. Nada neste repositório afirma o que desenvolvedores "disseram" até que tenham dito.

## Objetivo

Descobrir, com dados, **quais dores importam, quanto custam e o que desenvolvedores aceitariam mudar** para resolvê-las. Ordenar o catálogo de [12-funcoes-exclusivas.md](../../12-funcoes-exclusivas.md) e testar a hipótese central: *desenvolvedores trocariam (ou dividiriam) a máquina por um sistema que os protege de código de terceiros e de agentes.*

## Perguntas de pesquisa

1. Que práticas inseguras os desenvolvedores mantêm por conveniência (ex.: tokens de longa duração em `.env`, `curl | sh`, `npm install` sem olhar)?
2. Já tiveram ou quase tiveram um incidente (credencial vazada, dependência suspeita, agente que estragou algo)?
3. Como usam agentes de IA hoje e o que os impede de usá-los mais?
4. O que **não** aceitam abrir mão (editor, shell, Docker, Windows/macOS, jogos...)?
5. Em que contexto trocariam de sistema: máquina principal, segunda máquina, VM, dual boot?
6. Quanto de atrito aceitam por segurança (confirmações, raiz imutável, rede bloqueada por padrão)?
7. Qual a disposição a **adotar**? (Não perguntamos sobre pagar: dinheiro e pesquisa ficam separados.)

## Amostra

Meta: **24 entrevistas** (45 min) e **≥ 200 respostas** ao questionário. Entrevistas em 5 perfis, mínimo 4 por perfil:

| Perfil | Por que |
|---|---|
| Mantenedor de código aberto | Recebe código de desconhecidos |
| Desenvolvedor de produto que usa agentes de IA diariamente | C5 |
| Desenvolvedor de segurança, fintech, saúde ou infraestrutura | Exigências de conformidade |
| Consultor / freelancer que alterna clientes | Isolamento entre projetos |
| Estudante ou iniciante | Fricção e curva de aprendizado |

Recrutamento: Discord do projeto, GitHub (Discussions), redes pessoais e comunidades de desenvolvedores. **Viés declarado:** quem chega pelo Discord já se interessou pelo projeto; os resultados serão apresentados **como amostra autosselecionada**. Para compensar, buscar ativamente ≥ 8 entrevistados que **não** conhecem o projeto.

## Ética, privacidade e LGPD

- **Consentimento informado** por escrito antes da entrevista (modelo em [03-consentimento.md](03-consentimento.md)).
- Coleta mínima: sem nome, e-mail ou empresa nos dados de análise. Contato para agendamento fica separado e é apagado após a entrevista.
- Gravação de áudio **só com consentimento**; transcrição anonimizada; áudio apagado após a transcrição.
- Citações publicadas sem identificar a pessoa, com aprovação prévia quando puder identificá-la.
- Participação não gera promessa de acesso antecipado nem "favor" no programa de apoio. Pesquisa e doação são separadas.
- Dados brutos ficam fora do repositório público; publicamos **dados agregados e códigos de análise**.
- O controlador dos dados é a Caedral; contato para exercer direitos: canal de privacidade a definir com o jurídico antes de abrir o questionário (**pendência**).

## Análise

- Entrevistas: codificação aberta por duas pessoas, com concordância medida; temas e citações anônimas.
- Questionário: frequência por dor, **ranking de top 3**, segmentado por perfil; intervalos de confiança; **sem** extrapolar para "todos os desenvolvedores".
- Saída: ranking de dores, personas, requisitos revisados e lista de funções do catálogo que **perderam** prioridade (se a pesquisa não confirmar a dor, a função cai).

## Cronograma (ritmo voluntário)

| Semana | Atividade |
|---|---|
| 1 | Revisar instrumentos; teste-piloto com 3 pessoas; ajustar |
| 2–3 | Abrir questionário; agendar entrevistas |
| 3–6 | Entrevistas |
| 6–7 | Codificação e análise |
| 8 | Relatório publicado |

## O que a IA que redigiu estes instrumentos **não pode** fazer

Não entrevista, não recruta, não inventa respostas. Cabe a pessoas: aplicar, recrutar, conduzir e revisar. O papel de quem escreveu os instrumentos foi só prepará-los.
