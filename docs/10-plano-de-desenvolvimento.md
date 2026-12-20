# Plano de desenvolvimento

> Estado: rascunho 1, 2026-12-19. É o plano mestre. Detalhe de cada fase em [11-fases-detalhadas.md](11-fases-detalhadas.md); funções para desenvolvedores em [12-funcoes-exclusivas.md](12-funcoes-exclusivas.md); criptografia pós-quântica em [13-plano-pqc.md](13-plano-pqc.md); testes em [14-plano-de-testes.md](14-plano-de-testes.md). Prazos e valores são **estimativas de planejamento**, não promessas (ver [06-roadmap.md](06-roadmap.md) e [07-financiamento.md](07-financiamento.md)).

## O que este plano amarra

Este plano não muda o que foi decidido. Ele o ordena no tempo:

1. **Base própria sobre o kernel Linux**, não derivada de outra distro.
2. **Cinco pilares** (sem autoridade ambiente, estado transacional, causalidade, proveniência, agentes de IA como principais), implementados nas camadas C0 a C6 de [03-arquitetura.md](03-arquitetura.md).
3. **Criptografia pós-quântica híbrida desde a fundação**, nunca PQC sozinha, com agilidade de algoritmo.
4. **Funções próprias para o desenvolvedor**, no nível do sistema (catálogo em [12-funcoes-exclusivas.md](12-funcoes-exclusivas.md)).
5. **Segurança verificável**: cada afirmação aponta para teste, prova ou limite declarado.

## Mapa de fases

Dez fases. Cada uma só termina ao passar por um **portão** (G0 a G9) com critérios medidos. As fases se sobrepõem onde as dependências permitem; as camadas, não (ver "Dependências").

| Fase | Nome | Tipo | Meses | Indicativo | Marco |
|---|---|---|---|---|---|
| F0 | Estudo | Estudo | 0–2 | jan–fev 2027 | M0 |
| F1 | Pesquisa e protótipos descartáveis | Pesquisa | 1–4 | fev–abr 2027 | M0 |
| F2 | Fundação (C0) | Desenvolvimento | 3–7 | abr–ago 2027 | M1 |
| F3 | Autoridade e estado (C1, C2) | Desenvolvimento | 5–12 | jun–dez 2027 | M1 |
| F4 | Alfa fechado: proveniência, causalidade, agentes (C3, C4, C5) | Desenvolvimento + testes | 12–18 | jan–jun 2028 | M2 |
| F5 | Experiência do desenvolvedor (C6) e funções exclusivas | Desenvolvimento | 15–22 | abr–out 2028 | M2/M3 |
| F6 | Auditoria, endurecimento e prova | Segurança | 16–24 | mai–dez 2028 | M3 |
| F7 | Beta público | Testes abertos | 18–24 | jul–dez 2028 | M3 |
| F8 | Aplicação: pilotos em equipes reais | Adoção | 24–30 | 2029 (1º sem.) | pós-M3 |
| F9 | Release 1.0 e sustentação | Lançamento | 30–36 | 2029 (2º sem.) | 1.0 |

Mês 0 = início do trabalho com equipe financiada. Sem financiamento, os prazos se alongam na mesma proporção.

```
mês    0    3    6    9   12   15   18   21   24   27   30   33   36
F0    ██▌
F1     ████
F2          ████████
F3               ██████████████
F4                         ████████████
F5                              ██████████████
F6                                ████████████████
F7                                      ████████████
F8                                                  ████████████
F9                                                          ████████
```

## Princípios de execução

- **Camadas em ordem.** C0, depois C1 e C2, depois C3 a C5, depois C6. Cada camada é útil sozinha. Nenhuma funcionalidade de uma camada alta é entregue antes da base que ela exige.
- **Estudo e protótipo antes de compromisso.** Nada entra no produto sem passar por F0/F1 (estudo, spike com medição, ADR). Protótipos de F1 são descartáveis por regra.
- **Teste primeiro.** Todo requisito de segurança nasce como teste (ver [14-plano-de-testes.md](14-plano-de-testes.md)). Se não dá para testar, não é requisito, é desejo.
- **Híbrido sempre.** PQC e clássico juntos, em todo lugar, desde a primeira imagem (F2), não "no final".
- **Uso diário (dogfooding) cedo.** O time passa a trabalhar dentro do AEGIS OS assim que a fase F3 entrega o primeiro ambiente utilizável.
- **Relatório público a cada portão**: o que foi entregue, o que atrasou, o que mudou e por quê, mais o ledger financeiro.

## Portões (resumo)

O detalhe de cada critério está em [11-fases-detalhadas.md](11-fases-detalhadas.md).

| Portão | Passa quando |
|---|---|
| G0 Estudo | Estado da arte por pilar, modelo de ameaças v1 e pesquisa com desenvolvedores publicados; requisitos priorizados |
| G1 Pesquisa | ADRs fundadores aceitos (build, kernel, criptografia, formato de projeto); spikes medidos; plano B definido para cada decisão de alto risco |
| G2 Fundação | Imagem própria reprodutível por 2 builds independentes, boot medido, atualização assinada híbrida e A/B, tudo em CI |
| G3 Autoridade e estado | Suíte "dependência maliciosa" v1 e demonstração de rollback passam; time trabalha no sistema |
| G4 Alfa | Proveniência verificável por terceiros, consulta causal, agentes confinados; 50 testadores fechados ativos |
| G5 Experiência | Fluxo `git clone` → ambiente pronto → deploy sem tocar em configuração de segurança, medido com usuários |
| G6 Auditoria | Auditoria externa concluída, achados críticos e altos corrigidos, relatório integral publicado |
| G7 Beta | Métricas do beta atingidas (estabilidade, hardware, adoção) e programa de recompensa ativo |
| G8 Aplicação | Pilotos concluídos com resultados publicados; requisitos de equipes e conformidade atendidos |
| G9 1.0 | Seis meses de uso diário do time, auditoria resolvida, financiamento da sustentação garantido |

## Frentes contínuas

Rodam o tempo todo, com responsável próprio:

| Frente | O que faz |
|---|---|
| S1 Segurança e criptografia | Modelo de ameaças vivo, PQC, gestão de chaves, resposta a incidentes |
| S2 Testes e qualidade | Infraestrutura de testes em VM e hardware, fuzzing, suítes adversariais, métricas |
| S3 Build, release e infraestrutura | Sistema de build, reprodutibilidade, CI, servidores de atualização, espelhos |
| S4 Documentação e comunidade | Docs, ADRs, Discord, GitHub, programa de embaixadores, relatórios |
| S5 Financiamento e jurídico | Doações, parecer jurídico, entidade, contabilidade, marca |

## Distribuição indicativa do orçamento (US$ 500.000)

Outro recorte dos mesmos US$ 500 mil de [07-financiamento.md](07-financiamento.md) (lá por categoria, aqui por fase). Estimativa de planejamento, a revisar em cada portão.

| Fase | US$ mil | Observação |
|---|---:|---|
| F0 Estudo | 25 | Pesquisa com desenvolvedores, estado da arte, modelo de ameaças |
| F1 Pesquisa e protótipos | 40 | Spikes de build, boot, cripto, capabilities |
| F2 Fundação | 75 | Imagem, boot medido, atualização, PQC base |
| F3 Autoridade e estado | 105 | Maior fase de engenharia |
| F4 Alfa | 85 | Proveniência, causalidade, agentes |
| F5 Experiência | 45 | AEGIS Center, CLI, editores |
| F6 Auditoria e prova | 70 | Auditoria externa, verificação formal, revisão de criptografia |
| F7 Beta público | 30 | Hardware de teste, bounty inicial, comunidade |
| Reserva | 25 | Imprevistos |
| **Total** | **500** | |

**F8 e F9 não estão cobertas pelos US$ 500 mil.** Aplicação em pilotos, certificações e sustentação do 1.0 (correções de CVE do kernel, atualizações, suporte) são trabalho contínuo e exigem receita própria ou novo financiamento. Isso é dito aqui para que ninguém seja surpreendido: US$ 500 mil financiam o caminho até o **beta público**, não uma distro mantida para sempre.

## Equipe necessária (proposta)

Perfis, não nomes. Quantidades indicativas no pico:

| Perfil | Fases principais | Pico |
|---|---|---|
| Engenharia de kernel, boot e imagem | F1 a F3, F6 | 2 |
| Engenharia de sistemas em Rust (corretor de capabilities, transações, agentes) | F2 a F5 | 3 |
| Criptografia aplicada (e revisor externo independente) | F1 a F6 | 1 + externo |
| Segurança ofensiva e testes adversariais | F3 a F7 | 1 |
| Infraestrutura de testes e build | F1 a F7 | 1 |
| Experiência do desenvolvedor (app, CLI, editores) | F5 a F7 | 2 |
| Documentação e comunidade | F0 a F9 | 1 |
| Fundador: produto, direção, financiamento | todas | 1 |

Com US$ 500 mil em 24 meses não cabem todos em tempo integral o tempo todo. Por isso as fases se escalonam e a contratação é por fase, não de uma vez. O recorte entre contratos, contratados e voluntários da comunidade é decisão a registrar em ADR no M0.

## Dependências e caminho crítico

```
F0 → F1 → F2 (C0) → F3 (C1+C2) → F4 (C3+C4+C5) → F5 (C6) → F7 → F8 → F9
                         │             │                      ▲
                         └─ dogfooding ┴── F6 (auditoria) ────┘
```

Caminho crítico: **sistema de build reprodutível (F1/F2)** → **corretor de capabilities (F3)** → **camada transacional (F3)** → **agentes (F4)**. Se o build não for reprodutível, C3 não existe; se as capabilities não forem sólidas, C5 é teatro.

## Pontos de decisão e plano B

| Decisão | Quando | Plano B se falhar |
|---|---|---|
| Sistema de build: Yocto/OE, Buildroot ou ferramenta própria | F1, semana 6 | Escolher o mais simples que reproduza bit a bit; ferramenta própria só se os dois falharem nos critérios |
| Kernel LTS e versão mínima exigida (ver [13-plano-pqc.md](13-plano-pqc.md)) | F1 | Aceitar kernel mais antigo e portar o mínimo; nunca rebaixar a criptografia híbrida |
| Capabilities no Linux bastam para a ameaça-alvo? | Fim da F3 | Microvm (KVM) como padrão para código não confiável; reavaliar hipervisor de confiança menor no M3 |
| Replay determinístico além de processo único | F4 | Fica como pesquisa; não entra no 1.0 |
| Boot com assinatura PQC no firmware | F2 e contínuo | Cadeia dupla: Secure Boot clássico mais verificação PQC própria na etapa seguinte, medida no TPM (detalhe em [13-plano-pqc.md](13-plano-pqc.md)) |
| Substituir systemd | Depois do M1 | Manter systemd |

## Governança do plano

- Mudanças de prazo, escopo ou ordem de camadas só por **ADR público**.
- Revisão formal do plano em cada portão e relatório público.
- Qualquer corte por falta de dinheiro segue uma ordem declarada: primeiro ritmo e conveniências (C6), nunca auditoria, nunca testes de segurança, nunca o híbrido PQC.

## Riscos específicos deste plano

Complementa [09-riscos-e-decisoes-abertas.md](09-riscos-e-decisoes-abertas.md).

| Risco | Mitigação |
|---|---|
| Fases F2/F3 têm mais trabalho do que cabe nos prazos | Cortar escopo de pacotes e de hardware, não de segurança; portão só passa com critério cumprido |
| PQC no firmware e no TPM ainda não é universal | Plano de cadeia dupla e de migração em [13-plano-pqc.md](13-plano-pqc.md) |
| "Funções exclusivas" já existirem soltas em outras ferramentas | Prometemos a **integração no sistema**, não ineditismo de cada peça; ver [12-funcoes-exclusivas.md](12-funcoes-exclusivas.md) |
| Beta sem hardware suficiente | Matriz declarada pequena; ampliar só com dados |
| Custos recorrentes de manter a distro (F8/F9) | Plano de receita antes do G7; ver "F8 e F9" acima |
