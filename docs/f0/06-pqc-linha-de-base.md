# F0 · Relatório 06 — Criptografia pós-quântica: linha de base

> Estado: **rascunho 1**, 2026-12-19. Complementa [13-plano-pqc.md](../13-plano-pqc.md). Confiança: **B** = resumo de fonte secundária; **C** = conhecimento prévio sem fonte nesta rodada.

## Pergunta

Em dezembro de 2026, o que é padrão, o que é rascunho e o que a plataforma (kernel, firmware, TPM, bibliotecas) já suporta?

## Padrões

| Item | Estado | Fonte | Confiança |
|---|---|---|---|
| FIPS 203 (ML-KEM), 204 (ML-DSA), 205 (SLH-DSA) | Publicados em agosto de 2024 | — | C (bem conhecido) |
| FIPS 206 (FN-DSA, baseado em Falcon) | Rascunho submetido a aprovação em 28/08/2025. **Não confirmamos** a publicação do rascunho público | [lista pqc-forum do NIST](https://groups.google.com/a/list.nist.gov/g/pqc-forum/c/1HXzjlMUU6Y), [DigiCert](https://www.digicert.com/blog/quantum-ready-fndsa-nears-draft-approval-from-nist) | B |
| HQC | Escolhido pelo NIST como algoritmo de reserva para troca de chaves; rascunho de padrão previsto e versão final prevista para 2027. **Não confirmamos** se o rascunho saiu | [SecurityWeek](https://www.securityweek.com/nist-announces-hqc-as-fifth-standardized-post-quantum-algorithm/), pqc-forum | B |
| Assinaturas compostas (clássica + PQC) | Rascunhos do IETF; **ainda em mudança** | — | C |
| NSA CNSA 2.0 (prazos) | **Não levantado nesta rodada** | — | — |

## Plataforma

| Componente | Estado | Fonte | Confiança |
|---|---|---|---|
| Kernel Linux | ML-DSA para verificação no 7.0 (assinatura de módulos como primeiro uso); IMA/EVM com ML-DSA no 7.2 | [Phoronix 7.0](https://phoronix.com/news/linux-7.0-crypto-ml-dsa), [Phoronix 7.2](https://www.phoronix.com/news/Linux-7.2-Integrity) | B (imprensa; confirmar nos fontes). Assinar com `sign-file` depende da versão do OpenSSL |
| UEFI / Secure Boot | Fórum UEFI preparando suporte (ML-DSA, SLH-DSA, múltiplas assinaturas por imagem); **não** está em firmware comum | [Whitepaper do UEFI Forum](https://uefi.org/sites/default/files/resources/UEFI_PQC_Update_Whitepaper_Final.pdf), [webinar de abril de 2026](https://uefi.org/sites/default/files/resources/UEFI%20PQC%20Webinar%2020260423_Final.pdf) | B |
| Windows (referência de mercado) | Perfil composto opcional (MLDSA87 + ECDSA P-384), desligado por padrão, **repost de fórum do conteúdo da Microsoft** | [fórum](https://www.elevenforum.com/t/pqc-requirements-for-uefi-secure-boot-on-windows-11-27h2-devices.51254/) | C+ |
| Shim (Linux) | Discussão de 2025: ML-DSA-87 no shim distante por falta de multi-assinatura no firmware e de suporte em Authenticode | [lista efi](https://lists.einval.com/pipermail/efi/2025-March/000118.html) | B (**datada**) |
| Bootloader embarcado | wolfBoot já suporta ML-DSA (embarcado, não UEFI) | [wolfSSL](https://www.wolfssl.com/wolfboot-secure-boot-now-with-support-for-fips-204-ml-dsa-post-quantum-signature-algorithm/) | B |
| TPM 2.0 | **Não encontramos** especificação PQC publicada; precisa consulta direta ao TCG | — | — |
| OpenSSL 3.5+ | Inclui ML-KEM, ML-DSA, SLH-DSA | já em 04 | C |
| OpenSSH | Troca híbrida ML-KEM + X25519 existe em versões recentes; **confirmar a versão** | — | C |

## Leitura

1. A estratégia de **cadeia dupla de boot** do doc 13 continua correta: o firmware comum ainda não verifica PQC. O wolfBoot mostra que o caminho **no nosso estágio** é tecnicamente viável.
2. Kernel: se escolhermos um LTS anterior ao 7.0, **não terá** ML-DSA para módulos. Critério forte para a escolha do LTS. Quem fechar a decisão precisa verificar qual LTS inclui o quê.
3. HQC como reserva reforça a **agilidade de algoritmo**: o sistema deve poder trocar o KEM sem refazer formatos.
4. Os dois itens **sem informação** (TPM e CNSA 2.0) viram tarefas de F0/F1 explícitas.

## Tarefas abertas

- [ ] Ler os textos originais de FIPS 203/204/205 e dos rascunhos do IETF de assinaturas compostas.
- [ ] Consultar publicações do TCG sobre PQC em TPM.
- [ ] Levantar os prazos do CNSA 2.0 e de outras orientações governamentais (relevantes para o modo corporativo, F8).
- [ ] Conferir nos fontes do kernel o que cada LTS candidato inclui de criptografia PQC.
