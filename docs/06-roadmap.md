# Roadmap e prazos

**Convenção:** os prazos são em meses a partir do **Mês 0**, o início do trabalho com equipe financiada. Calendário indicativo assume Mês 0 = janeiro de 2027. Sem financiamento, o trabalho continua em ritmo voluntário e os prazos se alongam na mesma proporção; não prometemos datas fixas independentes de dinheiro e de pessoas.

Estas são **estimativas de planejamento**, revisadas ao final de cada marco e publicadas.

> O plano completo por fases (estudo, pesquisa, desenvolvimento, testes, beta, aplicação), com portões e orçamento por fase, está em [10-plano-de-desenvolvimento.md](10-plano-de-desenvolvimento.md). Este documento é o resumo por marcos.

## Marcos

| Marco | Meses | Indicativo | Entrega demonstrável |
|---|---|---|---|
| **M0 Fundação** | 0–3 | jan–mar 2027 | Repositório público e documentos. ADRs fundadores. Spike do sistema de build decidido. Primeira imagem própria iniciando em VM (UEFI, Secure Boot, vTPM) com teste automatizado. Especificação formal inicial das capabilities. |
| **M1 Pedra Fundamental** | 3–12 | abr–dez 2027 | ISO inicializável e instalador. Camadas C0, C1 e C2 funcionando: processos sem autoridade ambiente, snapshots e rollback por projeto, boot medido com disco selado, atualização assinada A/B, criptografia híbrida PQC em identidade e assinatura. **Demonstração pública:** `npm install` malicioso de teste falha em ler segredos e um agente de teste tem o trabalho desfeito com um comando. |
| **M2 Alfa** | 12–18 | jan–jun 2028 | C3 (proveniência, build reprodutível por terceiros), C4 (registro e consulta; replay de processo único), C5 (agentes como principais). Programa fechado com 50 testadores. Teste em hardware real (conjunto declarado). Início da auditoria externa. |
| **M3 Beta público** | 18–24 | jul–dez 2028 | AEGIS Center e integração com editores. Matriz de hardware suportado. Auditoria externa concluída e **publicada**. Programa de recompensa aberto. Documentação completa. |
| **1.0** | ~30–36 | 2029 | Condicionado ao resultado da auditoria, ao uso diário do time por 6 meses e ao financiamento. Avaliação formal sobre núcleo/hipervisor de confiança menor. |

## Dependências entre marcos

M1 depende de M0 (build e base). C3 e C4 dependem de C1 e C2 estáveis. C5 depende de tudo antes. Por isso agentes aparecem como demonstração parcial no M1 (usando só C1 e C2) e como recurso completo só no M2.

## Critérios de saída de cada marco

- Todos os testes automatizados do marco passam em CI.
- Demonstração reproduzível por qualquer pessoa a partir do repositório.
- Relatório público do marco: o que foi entregue, o que atrasou, o que mudou e por quê.
- Ledger financeiro do período publicado (ver [07-financiamento.md](07-financiamento.md)).

## Primeiras 12 semanas (M0 em detalhe)

| Semanas | Trabalho |
|---|---|
| 1–2 | Repositório público, CI, governança, ADR-001 (base própria sobre kernel Linux) |
| 2–6 | Spike do build: Yocto/OpenEmbedded vs Buildroot vs ferramenta própria. Critérios: reprodutibilidade, tempo de build, manutenção, licenças. ADR-002 |
| 4–8 | Kernel LTS endurecido + espaço de usuário mínimo + systemd, inicia em QEMU/UEFI |
| 6–10 | Secure Boot com chaves próprias, UKI assinada, vTPM, teste de boot em CI |
| 8–12 | Especificação formal (TLA+) das capabilities; ADR de criptografia com revisão externa; protótipo do corretor de capabilities |
