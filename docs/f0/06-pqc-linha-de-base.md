# F0 · Relatório 06 — Criptografia pós-quântica: linha de base

> Estado: **rascunho 2**, 2026-12-20, com fontes primárias ([fontes.md](fontes.md)). Complementa [13-plano-pqc.md](../13-plano-pqc.md). Níveis: **A** primária lida · **B** secundária · **C** conhecimento prévio · **X** tentamos a primária e **não conseguimos ler** (bloqueio ou página dinâmica).

## Pergunta

Em dezembro de 2026, o que é padrão, o que é rascunho e o que a plataforma (kernel, firmware, TPM, bibliotecas) já suporta?

## Padrões

| Item | Estado | Fonte | Nível |
|---|---|---|---|
| FIPS 203 (ML-KEM), 204 (ML-DSA), 205 (SLH-DSA) | Publicados em **13/08/2024**. A página do FIPS 203 informa que há erro identificado a ser corrigido em revisão futura ("errata") | [NIST CSRC](https://csrc.nist.gov/pubs/fips/203/final) | **A** |
| FIPS 206 (FN-DSA, Falcon) | Na página do projeto PQC do NIST (atualizada em **14/12/2026**): "**FIPS 206 (em desenvolvimento)**". **Não está publicado.** A URL do rascunho público que tentamos retorna 404 | [NIST PQC](https://csrc.nist.gov/projects/post-quantum-cryptography/post-quantum-cryptography-standardization) | **A** |
| HQC | Selecionado em **11/03/2025** como algoritmo de reserva para troca de chaves (base matemática diferente do ML-KEM). NIST planejava rascunho "em cerca de um ano" e **padrão final em 2027**. Não confirmamos se o rascunho saiu | [NIST, 11/03/2025](https://www.nist.gov/news-events/news/2025/03/nist-selects-hqc-fifth-algorithm-post-quantum-encryption) | **A** |
| Assinaturas compostas (clássica + PQC) | Rascunhos do IETF, ainda em mudança | — | **C** |
| NSA CNSA 2.0 (prazos) | A FAQ oficial retorna 403 ao acesso automatizado | — | **X** |

## Plataforma

| Componente | Estado | Fonte | Nível |
|---|---|---|---|
| **Kernel Linux, assinatura de módulos** | Documentação atual (7.4-rc7) diz que a facilidade embutida suporta **RSA, ECDSA P-384 e ML-DSA (FIPS 204)**; as chaves podem ser **ML-DSA-44, 65 ou 87** (`MODULE_SIG_KEY_TYPE_MLDSA_*`) | [documentação do kernel](https://www.kernel.org/doc/html/latest/admin-guide/module-signing.html) | **A** |
| Kernel: IMA/EVM com ML-DSA | Relatado para o 7.2 | [Phoronix](https://www.phoronix.com/news/Linux-7.2-Integrity) | **B** |
| **OpenSSL 3.5** | As notas da série 3.5 listam "suporte a algoritmos PQC (ML-KEM, ML-DSA e SLH-DSA)"; a série está na 3.5.10 (01/12/2026) | [notas do OpenSSL 3.5](https://www.openssl.org/news/openssl-3.5-notes.html) | **A**. Que seja LTS: **C** |
| **OpenSSH, troca de chaves** | `mlkem768x25519-sha256` (ML-KEM-768 + X25519) **disponível por padrão desde o OpenSSH 9.9 (19/09/2024)** | [notas de versão](https://www.openssh.com/releasenotes.html) | **A** |
| **OpenSSH, assinatura** | **Assinatura híbrida pós-quântica `ssh-mldsa44-ed25519` habilitada no OpenSSH 10.6 (06/10/2026)** (sem o sufixo experimental; chaves da implementação experimental anterior precisam ser regeneradas); o 10.6p2 a aceita como algoritmo de CA. `sshd` ganhou a opção `WarnWeakCrypto` (registra quando o cliente usa troca de chaves não segura contra computador quântico) | idem | **A** |
| **TPM 2.0** | A **TCG publicou o TPM 2.0 Library Spec v1.85 em 22/03/2026**, com **ML-KEM** (inclusive para chaves de endosso) e **ML-DSA** (inclusive para chaves de atestado), segundo o comunicado da TCG citado em busca. **Não conseguimos abrir** o comunicado nem a especificação. **Que existam TPMs de mercado com isso: sem informação** | [comunicado TCG (via busca)](https://trustedcomputinggroup.org/?p=123344), [wolfSSL](https://www.wolfssl.com/wolftpm-ftpm-v1-85-post-quantum/) | **B**/**X** |
| **UEFI / Secure Boot** | O whitepaper do UEFI Forum retorna 403 ao acesso automatizado. Pelos resumos: Fórum preparando suporte (ML-DSA, SLH-DSA, múltiplas assinaturas por imagem); não está em firmware comum | [UEFI Forum](https://uefi.org/sites/default/files/resources/UEFI_PQC_Update_Whitepaper_Final.pdf) | **X**, **B** pelos resumos |
| Windows (referência de mercado) | Perfil composto opcional, desligado por padrão, **repost de fórum** do conteúdo da Microsoft | [fórum](https://www.elevenforum.com/t/pqc-requirements-for-uefi-secure-boot-on-windows-11-27h2-devices.51254/) | **C+** |
| Shim (Linux) | Discussão de 2025 (**datada**): ML-DSA-87 no shim distante por falta de multi-assinatura no firmware | [lista efi](https://lists.einval.com/pipermail/efi/2025-March/000118.html) | **B** |

## Leitura

1. **A cadeia dupla de boot continua correta.** Firmware comum ainda não verifica PQC (nível B/X). A boa notícia: o kernel **já valida ML-DSA** em módulos e a TCG definiu PQC no TPM; ainda não sabemos se **hardware de mercado** implementa.
2. **O OpenSSH muda D13.** Ele já tem **assinatura híbrida pós-quântica** pronta (`ssh-mldsa44-ed25519`). Assinatura de commit do git por SSH (`gpg.format=ssh`) usa `ssh-keygen -Y`; **se** o `ssh-keygen` do 10.6 assina e verifica com essa chave (a **verificar**), D13 deixa de ser "inventar um formato" e passa a ser **integrar o que já existe**. Atenção: o conjunto de parâmetros é **ML-DSA-44** (categoria de segurança 2), **mais baixo** que o ML-DSA-65 do nosso plano. Isso vira decisão para o ADR de criptografia: aceitar 44 para assinatura de commits (vida curta) e exigir 65 ou mais para chaves de longa vida.
3. **Escolha do kernel LTS:** exigir ML-DSA em módulos significa kernel **≥ 7.0** (o que o Phoronix relata; a documentação atual já o descreve) e Landlock com **ABI ≥ 4**.
4. **HQC como reserva** reforça a agilidade: trocar o KEM sem refazer formatos.
5. **FIPS 206 ainda não existe**: não podemos planejar com FN-DSA como padrão publicado.

## Tarefas abertas

- [ ] Abrir o whitepaper do UEFI Forum e o comunicado e a especificação da TCG por navegador (os acessos automatizados foram bloqueados; **não contornamos** o bloqueio).
- [ ] Verificar se o `ssh-keygen` do OpenSSH 10.6 gera, assina e verifica com `ssh-mldsa44-ed25519` (teste prático na F1).
- [ ] Ler os rascunhos do IETF de assinaturas compostas.
- [ ] Levantar prazos do CNSA 2.0 (fonte primária).
- [ ] Confirmar se existe hardware de TPM com a v1.85.
- [ ] Mapear no código do kernel qual LTS inclui `MODULE_SIG_KEY_TYPE_MLDSA_*`.
