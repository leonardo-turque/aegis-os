# F0 · Relatório 06 — Criptografia pós-quântica: linha de base

> Estado: **rascunho 3**, 2026-12-20, com fontes primárias ([fontes.md](fontes.md)). Complementa [13-plano-pqc.md](../13-plano-pqc.md). Níveis: **A** primária lida · **B** secundária · **C** conhecimento prévio · **X** tentamos a primária e **não conseguimos ler** (bloqueio ou página dinâmica).

## Pergunta

Em dezembro de 2026, o que é padrão, o que é rascunho e o que a plataforma (kernel, firmware, TPM, bibliotecas) já suporta?

## Padrões

| Item | Estado | Fonte | Nível |
|---|---|---|---|
| FIPS 203 (ML-KEM), 204 (ML-DSA), 205 (SLH-DSA) | Publicados em **13/08/2024**. A página do FIPS 203 informa que há erro identificado a ser corrigido em revisão futura ("errata") | [NIST CSRC](https://csrc.nist.gov/pubs/fips/203/final) | **A** |
| HQC | Selecionado em **11/03/2025** como algoritmo de reserva para troca de chaves (base matemática diferente do ML-KEM). NIST planejava rascunho "em cerca de um ano" e **padrão final em 2027**. Não confirmamos se o rascunho saiu | [NIST, 11/03/2025](https://www.nist.gov/news-events/news/2025/03/nist-selects-hqc-fifth-algorithm-post-quantum-encryption) | **A** |
| Assinaturas compostas (clássica + PQC) | Rascunhos do IETF, ainda em mudança | — | **C** |
| FIPS 206 (FN-DSA, Falcon) | Na página do projeto PQC do NIST (atualizada em **14/12/2026**): "**FIPS 206 (em desenvolvimento)**". **Não está publicado.** A URL do rascunho público retorna **404** também no navegador. Busca só achou apresentações do NIST (2025: rascunho "em breve"; NIST IR de jan/2026 ainda trata o FIPS 206 como futuro) | [NIST PQC](https://csrc.nist.gov/projects/post-quantum-cryptography/post-quantum-cryptography-standardization), [apresentação NIST](https://csrc.nist.gov/presentations/2025/fips-206-fn-dsa-falcon) | **A**/**B** |
| **NSA CNSA 2.0: prazos** (FAQ v2.3, out/2025, 31 p.) | Meta de ficar resistente a quântico **bem antes de 2035** (NSM-10). **1º/jan/2027:** CNSA 2.0 exigido em **novas aquisições** de sistemas de segurança nacional (NSS) e novos *deployments* devem ser compatíveis. **31/dez/2030:** equipamento e serviço NSS que não suporta CNSA 2.0 deve ser **retirado**, salvo exceção; transição de equipamento em campo concluída até aí. **31/dez/2031:** algoritmos CNSA 2.0 **obrigatórios**, salvo nota em contrário. Arquivamento de certificados NIAP não resistentes: previsto para **fim de 2027**. As datas foram lidas **em imagem das páginas 17 e 18** do PDF: conferir a transcrição antes de citar em documento externo | [FAQ CNSA 2.0](https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/0/CSI_CNSA_2.0_FAQ_.PDF), [comunicado NSA, 07/09/2022](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/3148990/nsa-releases-future-quantum-resistant-qr-algorithm-requirements-for-national-security-systems/) | **A** (lido por imagem) |
| **NSA sobre híbridos** (FAQ, p. 26–29) | A NSA **não exigirá** produtos híbridos: confia nos algoritmos CNSA 2.0. NSS só é "resistente a quântico" usando CNSA 2.0 **de forma aprovada pela NSA** e validada. Híbridos "adicionam complexidade"; podem ser **"no mais forte, ou até mais fracos"** que seus componentes (debate aberto na indústria). Aceita híbrido onde a **interoperabilidade** exige (IKEv2: ML-KEM-1024 somado a troca de chaves clássica). Para PKI, recomenda **PKI paralela** em vez de certificado híbrido. **Não usar solução QR não padronizada** em sistemas NSS. Conjunto citado para troca de chaves: **ML-KEM-1024** | idem | **A** (lido por imagem) |
| Alvo de público da NSA | Orientação é para **sistemas de segurança nacional dos EUA**; não é regra para desenvolvedores em geral | idem | **A** |

## Plataforma

| Componente | Estado | Fonte | Nível |
|---|---|---|---|
| **Kernel Linux, assinatura de módulos** | Documentação atual (7.4-rc7) diz que a facilidade embutida suporta **RSA, ECDSA P-384 e ML-DSA (FIPS 204)**; as chaves podem ser **ML-DSA-44, 65 ou 87** (`MODULE_SIG_KEY_TYPE_MLDSA_*`) | [documentação do kernel](https://www.kernel.org/doc/html/latest/admin-guide/module-signing.html) | **A** |
| Kernel: IMA/EVM com ML-DSA | Relatado para o 7.2 | [Phoronix](https://www.phoronix.com/news/Linux-7.2-Integrity) | **B** |
| **OpenSSL 3.5** | As notas da série 3.5 listam "suporte a algoritmos PQC (ML-KEM, ML-DSA e SLH-DSA)"; a série está na 3.5.10 (01/12/2026) | [notas do OpenSSL 3.5](https://www.openssl.org/news/openssl-3.5-notes.html) | **A**. Que seja LTS: **C** |
| **OpenSSH, troca de chaves** | `mlkem768x25519-sha256` (ML-KEM-768 + X25519) **disponível por padrão desde o OpenSSH 9.9 (19/09/2024)** | [notas de versão](https://www.openssh.com/releasenotes.html) | **A** |
| **OpenSSH, assinatura** | **Assinatura híbrida pós-quântica `ssh-mldsa44-ed25519` habilitada no OpenSSH 10.6 (06/10/2026)** (sem o sufixo experimental; chaves da implementação experimental anterior precisam ser regeneradas); o 10.6p2 a aceita como algoritmo de CA. `sshd` ganhou a opção `WarnWeakCrypto` (registra quando o cliente usa troca de chaves não segura contra computador quântico) | idem | **A** |
| **TPM 2.0** | **Lido na TCG.** Spec **v1.85 (março/2026)** é a última; comunicado de **22/03/2026**: **ML-KEM** (inclusive chaves de endosso) e **ML-DSA** (inclusive chaves de atestado), novos comandos `SignVerifySequenceStart`, `SignSequenceComplete`, `VerifySequenceComplete` (assinar a mensagem inteira, sem *digest*), e suporte a Curve25519/Curve448. **24/08/2026:** guia da TCG diz que "TPM pronto para PQC" é o que implementa o **PC Client Platform TPM Profile (PTP) 1.07**; há também a designação **"PQC-upgradable"** (atualizável). A TCG **ainda vai** criar certificação para "PQC-ready". A TCG afirma que 90 % das empresas não têm roteiro PQC (dado da própria TCG). **Que existam TPMs de mercado com PTP 1.07: continua sem informação** | [comunicado v1.85](https://www.trustedcomputinggroup.org/news/new-computing-specification-implements-pqc-measures-to-protect-users-from-quantum-attacks), [guia de 24/08/2026](https://www.trustedcomputinggroup.org/news/new-guidance-sets-benchmark-for-true-quantum-safe-security-readiness), [página da especificação](https://www.trustedcomputinggroup.org/resources/documents/tpm-library-specification), [wolfSSL](https://www.wolfssl.com/wolftpm-ftpm-v1-85-post-quantum/) | **A** (spec); mercado **sem fonte** |
| **UEFI / Secure Boot** | O whitepaper do UEFI Forum fica atrás de uma **verificação anti-robô da Cloudflare** também no navegador do app. **Não passamos pela verificação.** Pelos resumos: Fórum preparando suporte (ML-DSA, SLH-DSA, múltiplas assinaturas por imagem); não está em firmware comum. **Precisa de uma pessoa** para baixar o PDF | [UEFI Forum](https://uefi.org/sites/default/files/resources/UEFI_PQC_Update_Whitepaper_Final.pdf) | **X**, **B** pelos resumos |
| Windows (referência de mercado) | Perfil composto opcional, desligado por padrão, **repost de fórum** do conteúdo da Microsoft | [fórum](https://www.elevenforum.com/t/pqc-requirements-for-uefi-secure-boot-on-windows-11-27h2-devices.51254/) | **C+** |
| Shim (Linux) | Discussão de 2025 (**datada**): ML-DSA-87 no shim distante por falta de multi-assinatura no firmware | [lista efi](https://lists.einval.com/pipermail/efi/2025-March/000118.html) | **B** |

## Leitura

1. **A cadeia dupla de boot continua correta.** Firmware comum ainda não verifica PQC (nível B/X). A boa notícia: o kernel **já valida ML-DSA** em módulos e a TCG **publicou** PQC no TPM (v1.85, PTP 1.07 como base); ainda não sabemos se **hardware de mercado** implementa. O instalador deve **detectar** o TPM e usar chave de atestado ML-DSA só se existir.
6. **A NSA contradiz parcialmente o nosso "sempre híbrido".** Para sistemas de segurança nacional ela não exige híbrido e alerta que híbrido pode não ser mais forte. Nosso público é outro (desenvolvedores), e o híbrido protege contra **falha de implementação ou de análise** de um algoritmo novo, o que é um risco real em 2026; mas a posição é registrada e o ADR de criptografia deve prever **dois perfis**: *híbrido* (padrão) e *CNSA 2.0* (ML-KEM-1024, e o conjunto de assinatura equivalente, sem híbrido) para quem precisar de conformidade.
7. **ML-KEM-768 não é o conjunto CNSA 2.0** (a FAQ cita ML-KEM-1024). Nosso padrão 768 é escolha de desempenho e compatibilidade (é o do OpenSSH 9.9 e do TLS híbrido comum). Se a conformidade com sistemas dos EUA entrar no escopo, o perfil CNSA 2.0 usa 1024.
8. **Prazos CNSA 2.0 (2027, 2030, 2031) são o relógio externo mais forte** para "quando o mercado exige PQC". Eles pesam para quem vende a governo e fornecedores; não obrigam o AEGIS, mas explicam por que F6/F7 (2028) não podem chegar sem PQC pronto.
2. **O OpenSSH muda D13.** Ele já tem **assinatura híbrida pós-quântica** pronta (`ssh-mldsa44-ed25519`). Assinatura de commit do git por SSH (`gpg.format=ssh`) usa `ssh-keygen -Y`; o `ssh-keygen` do 10.6 **assina e verifica com essa chave (testado, ver [experimento E1](experimentos.md): 14 de 14)**, inclusive commit do git e login ssh; D13 deixa de ser "inventar um formato" e passa a ser **integrar o que já existe**. O custo é tamanho: assinatura de 5,4 KB e commit ≈ 11× maior. Atenção: o conjunto de parâmetros é **ML-DSA-44** (categoria de segurança 2), **mais baixo** que o ML-DSA-65 do nosso plano. Isso vira decisão para o ADR de criptografia: aceitar 44 para assinatura de commits (vida curta) e exigir 65 ou mais para chaves de longa vida.
3. **Escolha do kernel LTS:** exigir ML-DSA em módulos significa kernel **≥ 7.0** (o que o Phoronix relata; a documentação atual já o descreve) e Landlock com **ABI ≥ 4**.
4. **HQC como reserva** reforça a agilidade: trocar o KEM sem refazer formatos.
5. **FIPS 206 ainda não existe**: não podemos planejar com FN-DSA como padrão publicado.

## Tarefas abertas

- [ ] **Uma pessoa** baixa o whitepaper do UEFI Forum (verificação anti-robô da Cloudflare; **não contornamos**) e o coloca em `docs/f0/` ou nos envia. TCG e NSA: **feito** (lidos por navegador).
- [x] `ssh-keygen` do OpenSSH 10.6 gera, assina e verifica com `ssh-mldsa44-ed25519`: **sim** ([E1](experimentos.md)). Falta testar a versão com OpenSSL, GitHub/GitLab e `ssh-agent`.
- [ ] Ler os rascunhos do IETF de assinaturas compostas.
- [x] Prazos do CNSA 2.0 levantados na FAQ v2.3 (falta ler o aviso CSA com a tabela por categoria de produto; conferir a transcrição das datas).
- [ ] Confirmar se existe hardware de TPM com PTP 1.07 / v1.85 (a TCG ainda não tem certificação; procurar anúncios de fabricantes em fonte primária).
- [ ] Decidir no ADR de criptografia os dois perfis (híbrido e CNSA 2.0) e o conjunto de parâmetros de assinatura.
- [ ] Mapear no código do kernel qual LTS inclui `MODULE_SIG_KEY_TYPE_MLDSA_*`.
