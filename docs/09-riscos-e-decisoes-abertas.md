# Riscos e decisões em aberto

## Riscos principais

| Risco | Impacto | Mitigação |
|---|---|---|
| **Escopo grande demais** (distro + SO + segurança + agentes) | Projeto não termina | Camadas ordenadas, cada uma útil sozinha; M1 entrega só C0–C2 |
| **Equipe pequena** | Prazos estouram | Prazos relativos ao financiamento; relatório público a cada marco; corte de ritmo antes de corte de auditoria |
| **Manter uma distro inteira é trabalho contínuo** (CVEs, kernel, pacotes) | Custo recorrente alto | Escopo mínimo de pacotes; automação de builds e atualizações; só o necessário para desenvolvimento |
| **Garantias de capabilities sobre Linux são limitadas** pela superfície do kernel | Falsa sensação de segurança | Dizer isso; microVM para código não confiável; reavaliar núcleo no M3 |
| **PQC é jovem** | Algoritmo quebrado no futuro | Sempre híbrido, agilidade de algoritmo, revisão externa |
| **Transações não desfazem efeitos externos** | Expectativa errada | Rede é capability; efeitos externos são bloqueados por padrão e registrados |
| **Nome pode colidir com outros projetos** | Confusão e risco de marca | Decisão do fundador de manter AEGIS OS (ADR-001). Usar sempre "AEGIS OS by Caedral", subdomínio da Caedral, busca formal de marca antes do lançamento público; reavaliar se a busca apontar conflito |
| **Questões legais de arrecadação** | Bloqueio de doações, problema fiscal | Parecer jurídico antes de abrir doações |
| **Dependência de uma pessoa** | Fator ônibus = 1 | Documentação, governança aberta, contribuidores no Discord e GitHub |
| **Hardware** (TPM, firmware) varia muito | Boot medido instável em PCs reais | Matriz de hardware pequena e declarada; teste em máquinas físicas já no M1 |

## Decisões em aberto

| # | Decisão | Quando | Dono |
|---|---|---|---|
| D1 | ~~Nome definitivo~~ Decidido: AEGIS OS (ADR-001). Resta a busca formal de marca e a decisão final se houver conflito | Antes do lançamento público | Fundador |
| D2 | Sistema de build (Yocto/OE, Buildroot ou próprio) | M0, semana 6 | Engenharia |
| D3 | Entidade que recebe os recursos | Antes de abrir doações | Fundador + jurídico |
| D4 | Parâmetros finais de criptografia | M0 | Engenharia + revisor externo |
| D5 | Init: manter systemd ou substituir | Depois do M1 | Engenharia |
| D6 | Organização e nome do repositório no GitHub | Antes da publicação | Fundador |
| D7 | Idioma oficial da documentação (hoje pt-BR; site em inglês) | M0 | Fundador |

## Registro de decisões já tomadas

- Base: **distro própria sobre o kernel Linux**, não derivada de outra distro (2026-12-19).
- Marca visual: Caedral (tinta `#202830`, papel `#F2F2F2`). Nome do produto: **AEGIS OS**, domínio `aegis.caedral.com`, ver ADR-001.
- Licença: Apache-2.0.
- Meta de financiamento: US$ 500.000, uso exclusivo no projeto.
- Canal de comunidade: Discord.
