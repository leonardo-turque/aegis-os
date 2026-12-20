# Plano de criptografia pós-quântica

> Complementa [04-seguranca-e-criptografia.md](04-seguranca-e-criptografia.md). Estado: rascunho 1, 2026-12-19. Os parâmetros finais saem do ADR de criptografia (F1), revisado por criptógrafo externo. Itens marcados **verificar** dependem de versões e padrões que mudam; confirmar na F1 antes de decidir.

## Regras que não mudam

1. **Híbrido sempre.** PQC combinado com algoritmo clássico consolidado, em todo lugar. O SIKE foi quebrado em 2022; algoritmos pós-quânticos são acreditados seguros, não provados.
2. **Nunca criptografia própria.** Só implementações auditadas e vetores oficiais de teste.
3. **Agilidade.** Todo formato carrega identificador de algoritmo; trocar um algoritmo não pode exigir reescrever o sistema.
4. **PQC desde a primeira imagem (F2)**, não adicionada no final.
5. **Honestidade.** Onde a plataforma ainda não permite PQC (firmware, TPM), dizemos e mostramos o que fazemos no lugar.

## Duas ameaças diferentes

| Ameaça | O que atinge | Prioridade |
|---|---|---|
| **Colher agora, decifrar depois** | Confidencialidade: tráfego e dados gravados hoje e decifrados quando houver computador quântico | **Alta, já.** Troca de chaves híbrida (ML-KEM + X25519) em tudo que sai da máquina |
| **Forjar assinatura no futuro** | Autenticidade: atualização, boot, atestado, identidade assinados com chave de longa vida | **Alta para chaves de longa vida** (raiz, atualização, firmware). Menos urgente para assinatura de vida curta |
| Ataque a cifra simétrica | AES-256 e hashes de 256 bits | Sem mudança necessária. AES-256 é considerado seguro contra ataques quânticos conhecidos |

## Inventário de uso de criptografia

| Uso | Esquema proposto | Camada | Fase |
|---|---|---|---|
| Troca de chaves em TLS | X25519 + ML-KEM-768 (grupo híbrido) via OpenSSL 3.5 ou posterior | C0 | F2 |
| Troca de chaves em SSH | Híbrido ML-KEM-768 + X25519 (`mlkem768x25519-sha256`, disponível por padrão no OpenSSH desde a 9.9; confirmado nas notas de versão) | C0 | F2 |
| VPN e malha entre máquinas | WireGuard não é pós-quântico por si; avaliar Rosenpass ou equivalente para chave pré-compartilhada pós-quântica (**verificar** maturidade) | C0 | F5–F8 |
| Assinatura de atualização | ML-DSA-65 + Ed25519 (composta), papéis separados (modelo TUF) | C0 | F2 |
| Raiz de confiança de atualização e de imagem | SLH-DSA como raiz offline, mais o par acima | C0 | F2 |
| Assinatura do kernel, UKI e módulos | Ver "Cadeia de boot" | C0 | F2 |
| Identidade de pessoa, máquina, projeto, build, agente | Chaves híbridas ML-DSA + Ed25519 | C0, C3 | F2–F4 |
| Atestados (SLSA/in-toto) e log de transparência | Assinatura híbrida; formato com agilidade | C3 | F4 |
| Registro causal encadeado | Hash SHA-384/SHA-3 e assinatura híbrida periódica de checkpoints | C4 | F4 |
| Cifra do disco | AES-256 (XTS) em LUKS2 | C0 | F2 |
| Selagem de chave ao boot medido | TPM2 (clássico; ver "Limites do TPM") | C0 | F2 |
| Cofre de segredos | AES-256-GCM / ChaCha20-Poly1305; chaves de longa vida encapsuladas com ML-KEM + X25519 | C0 | F2–F3 |
| Assinatura de commits e certificados locais | Avaliar a assinatura híbrida **do OpenSSH 10.6** (`ssh-mldsa44-ed25519`, ML-DSA-44) para commits via `gpg.format=ssh`; para chaves de vida longa, ML-DSA-65 ou superior; TLS híbrido | C6 | F5 |

## Cadeia de boot: o limite honesto

O firmware UEFI comum **ainda não** verifica assinaturas pós-quânticas. O Fórum UEFI está preparando as mudanças (ML-DSA e SLH-DSA, múltiplas assinaturas por imagem, novos formatos de bancos de chaves), e a Microsoft descreve um perfil composto opcional para um Windows futuro. Isso quer dizer que, em PCs comuns de 2027, **não podemos exigir PQC no firmware**.

**Estratégia: cadeia dupla.**

1. **Camada de firmware (clássica, enquanto for o que existe):** Secure Boot com chaves próprias, como planejado. Mantém o que o hardware faz.
2. **Camada nossa (PQC, desde o primeiro dia):** a UKI e o initrd carregam uma **assinatura híbrida ML-DSA + Ed25519** da imagem completa, verificada por um estágio nosso **antes** de montar a raiz e de liberar o disco. A raiz imutável é protegida por dm-verity cujo hash raiz está coberto por essa assinatura. A verificação e o hash do que foi aceito são **medidos no TPM**, e o disco só abre com essa medição.
3. **Migração:** quando o firmware das máquinas da matriz suportar assinaturas PQC, a camada 1 passa a ser híbrida também, sem mudar a camada 2.

**Consequência a dizer em voz alta:** até o firmware mudar, um atacante que quebre a assinatura clássica **do firmware** pode alterar o primeiro estágio. A camada 2 limita o dano: qualquer imagem adulterada que não tenha a assinatura híbrida não abre o disco nem recebe os segredos.

## Kernel

- Assinatura de módulos do kernel com ML-DSA: a documentação atual do kernel (7.4-rc7) lista ML-DSA-44, 65 e 87 como tipos de chave de assinatura de módulos (**nível A**, [f0/06](f0/06-pqc-linha-de-base.md)); a imprensa especializada relata a entrada no Linux 7.0 e IMA/EVM com ML-DSA no 7.2. **Verificar** a versão LTS escolhida; se o LTS escolhido for anterior, portamos o mínimo e declaramos a diferença.
- A assinatura com ML-DSA em ferramentas do kernel depende da biblioteca criptográfica usada na assinatura (OpenSSL); **verificar** o que está disponível quando fecharmos a versão.
- O critério de escolha de kernel na F1 inclui suporte PQC para módulos e IMA, ao lado de Landlock, eBPF e prazo de suporte longo.

## Limites do TPM

A TCG publicou em março de 2026 o TPM 2.0 Library Spec v1.85 com ML-KEM e ML-DSA (comunicado e página da especificação **lidos**) e, em agosto de 2026, definiu "TPM pronto para PQC" como o que implementa o PTP 1.07 (a certificação ainda será criada). Mas **não sabemos se há TPMs de mercado que o implementem**: assumimos que os TPMs de PCs de hoje não têm algoritmos pós-quânticos. A selagem de chave ao estado do boot depende da proteção do próprio TPM. Isso é aceitável para o que o TPM faz aqui (proteger a chave **no dispositivo**, contra quem tem o disco desligado), e **não** é vulnerável a "colher agora, decifrar depois", porque o segredo selado não trafega. Aplicamos AES-256 no disco. Se uma especificação PQC de TPM for publicada e chegar ao hardware (**verificar** nas publicações do TCG durante F1 e a cada portão), entra por ADR.

## Posição da NSA e dois perfis de criptografia

A FAQ do CNSA 2.0 da NSA (lida; ver [f0/06](f0/06-pqc-linha-de-base.md)) **não exige híbrido** para sistemas de segurança nacional, diz que híbridos podem ser "no mais forte, ou até mais fracos" que os componentes, e usa **ML-KEM-1024**. Nosso padrão (ML-KEM-768 + X25519, assinatura híbrida) atende a outro público e outro risco: **falha de implementação ou de análise** de algoritmo novo. Por isso o ADR de criptografia (F1) deve definir **dois perfis**: **híbrido** (padrão, desenvolvedores) e **CNSA 2.0** (sem híbrido, parâmetros maiores, para quem precisa de conformidade). Prazos da NSA (2027, 2030, 2031) são o relógio externo que motiva ter os dois prontos antes do beta público.

## Identidade e certificados

- Formato de chave e de assinatura com **agilidade** e com identificador de algoritmo.
- Assinaturas compostas (clássica + PQC numa só) seguem rascunhos do IETF que ainda estão mudando; **verificar** estado antes de congelar o formato. Se o padrão não estiver estável na F2, usamos duas assinaturas independentes lado a lado, e ambas precisam validar, e migramos depois.
- Ciclo de vida: criação, rotação, revogação e recuperação documentados; raiz offline com cerimônia pública e testemunhas; chaves de assinatura de atualização em HSM com suporte a PQC **ou** em máquina offline com cerimônia (decisão na F1).

## Bibliotecas

Candidatas: OpenSSL 3.5 ou posterior, aws-lc, liboqs, RustCrypto. Critérios: auditoria existente, vetores oficiais, tempo constante, licença, manutenção. A escolha sai da F1, com revisão externa. Para cada biblioteca, registramos versão fixada e como acompanhamos correções.

## Testes de PQC (resumo; detalhe em 14)

- Vetores oficiais do NIST (KAT e ACVP) para ML-KEM, ML-DSA e SLH-DSA.
- Interoperabilidade cruzada com outras implementações.
- Testes de tempo constante (técnicas estatísticas e de análise de memória) nas implementações usadas.
- **Teste de rebaixamento:** tentativa de forçar o sistema a aceitar só-clássico, só-PQC ou algoritmo desconhecido; deve falhar.
- Teste de agilidade: trocar um algoritmo de teste por outro sem mudar código dos clientes.
- Fuzzing dos parsers de chave, assinatura e certificado.
- Ensaio de **rotação de emergência**: simular quebra de um algoritmo e medir o tempo para publicar atualização que o substitui.

## Cronograma

| Fase | Entrega de PQC |
|---|---|
| F0 | Linha de base: estado de OpenSSL, OpenSSH, kernel, UEFI, TPM, rascunhos de padrões |
| F1 | ADR de criptografia revisado por externo; protótipo da cadeia dupla; escolha de bibliotecas; plano de chaves e de cerimônia |
| F2 | Imagem com atualização assinada híbrida, raiz SLH-DSA, cadeia dupla de boot, TLS e SSH híbridos |
| F3 | Cofre com encapsulamento híbrido; identidade híbrida de pessoas, máquinas e projetos |
| F4 | Atestados e checkpoints do registro assinados de forma híbrida; identidade de agentes |
| F5 | Assinatura de commits, certificados locais, inventário criptográfico (D12–D13) |
| F6 | Revisão independente de criptografia; correções |
| F8–F9 | Relatório de prontidão PQC para equipes; revisão do plano conforme novos padrões (por exemplo outros algoritmos do NIST) |

## O que pode mudar

- Padrões em andamento podem ser incorporados por ADR: FN-DSA (FIPS 206; rascunho submetido a aprovação em agosto de 2025), assinaturas compostas (rascunhos do IETF) e HQC como algoritmo de reserva para troca de chaves (padrão final previsto para 2027). Situação de cada um em [f0/06-pqc-linha-de-base.md](f0/06-pqc-linha-de-base.md); **verificar** a cada portão.
- Se um algoritmo for quebrado, o plano é: parte clássica mantém a proteção, publicamos atualização de emergência e revogamos as chaves afetadas.

## Fontes consultadas

- [Linux 7.0 e ML-DSA (Phoronix)](https://phoronix.com/news/linux-7.0-crypto-ml-dsa)
- [Linux 7.2: IMA e EVM com ML-DSA (Phoronix)](https://www.phoronix.com/news/Linux-7.2-Integrity)
- [UEFI PQC Update Whitepaper (UEFI Forum)](https://uefi.org/sites/default/files/resources/UEFI_PQC_Update_Whitepaper_Final.pdf) (**não lido**: verificação anti-robô)
- [TCG: TPM 2.0 v1.85 com PQC](https://www.trustedcomputinggroup.org/news/new-computing-specification-implements-pqc-measures-to-protect-users-from-quantum-attacks) e [guia de TPM pronto para PQC](https://www.trustedcomputinggroup.org/news/new-guidance-sets-benchmark-for-true-quantum-safe-security-readiness)
- [NSA: FAQ do CNSA 2.0](https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/0/CSI_CNSA_2.0_FAQ_.PDF)
- [PQC e Secure Boot, Windows 11 27H2 (repost do conteúdo da Microsoft)](https://www.elevenforum.com/t/pqc-requirements-for-uefi-secure-boot-on-windows-11-27h2-devices.51254/)

Essas fontes são secundárias em parte; a F1 as substitui por leitura dos fontes e das especificações originais.
