# F0 · Guia de revisão externa

> Estado: **pronto para uso**, 2026-12-20. **Nenhuma revisão externa foi feita até agora**: todos os documentos de F0 foram escritos e conferidos pelo próprio projeto. Este guia existe para mudar isso. Convite em [convite-revisores.md](convite-revisores.md) (**rascunho, não publicado**). Registro das respostas em [revisoes.md](revisoes.md).

## O que pedimos, e o que **não** pedimos

**Pedimos:** que pessoas **de fora do projeto** procurem **erros**, **premissas fracas**, **ameaças esquecidas** e **requisitos que ninguém consegue testar**, nos documentos de F0. Queremos ouvir "isto está errado" **antes** de construir em cima.

**Não é:** auditoria, certificação ou aval. Nenhum revisor "aprova" o AEGIS, e **não usaremos o nome de ninguém** para dar credibilidade sem permissão escrita. A auditoria externa de segurança e de criptografia é um requisito à parte (R-X-04, fase F6).

**Não prometemos pagamento.** O dinheiro arrecadado é destinado a desenvolvimento, não a esta revisão. Prometemos **crédito**, se você quiser, e **resposta pública** a cada ponto (ver "O que fazemos com o que você enviar").

## O que há para revisar

Tamanho total: cerca de 28 mil palavras. Ninguém precisa ler tudo: escolha **um pacote**.

| Pacote | Arquivos | Tempo (leitura atenta) | Perfil que ajuda mais |
|---|---|---|---|
| **A. Modelo de ameaças** | [07](07-modelo-de-ameacas-v1.md) | 1 a 2 h | Segurança de sistemas, *red team*, modelagem de ameaças |
| **B. Criptografia e PQC** | [06](06-pqc-linha-de-base.md), [13-plano-pqc](../13-plano-pqc.md), [experimentos](experimentos.md) | 2 a 3 h | Criptógrafo(a), quem trabalha com PKI, TLS, SSH, TPM ou UEFI |
| **C. Isolamento e agentes** | [02](02-capabilities-e-isolamento.md), [05](05-agentes-de-ia.md), [09](09-sistemas-de-referencia.md) (seções 1 a 5), [10](10-mais-sistemas-de-referencia.md) (seção 3), [11](11-flatcar-e-cloud-hypervisor.md) (seção 2) | 3 a 4 h | Kernel Linux (Landlock, seccomp, namespaces), virtualização, segurança de agentes de IA |
| **D. Boot, atualização e build** | [03](03-sistemas-imutaveis-e-build.md), [09](09-sistemas-de-referencia.md) (seção 7), [10](10-mais-sistemas-de-referencia.md) (seções 1, 2 e 7), [11](11-flatcar-e-cloud-hypervisor.md) (seção 1), [01](01-cadeia-de-suprimentos-e-evidencias.md), [04](04-proveniencia-e-causalidade.md) | 3 a 4 h | Boot seguro, TPM, atualização A/B, *reproducible builds*, SLSA |
| **E. Catálogo de requisitos** | [08](08-requisitos.md) | 2 a 3 h | Qualquer engenheiro(a) com experiência em testes ou em produto de segurança |
| **F. Fontes e método** | [fontes](fontes.md) e qualquer relatório | 1 a 2 h | Quem confere citações e números |

**Visão geral em 30 minutos** (para quem só quer ver se vale a pena): [README de F0](README.md), [visão](../00-visao.md) e [arquitetura](../03-arquitetura.md).

## Onde sabemos que somos mais fracos

Dizemos isto de antemão para você **não perder tempo** com o óbvio e **atacar o que importa**.

1. **A hipótese central ("o novo é a integração") não foi testada.** Falta o relatório "o que já existe" por função (D01 a D18). Se alguma função já existe pronta, queremos saber o nome.
2. **Nenhum número de desempenho foi medido por nós.** Tudo que dizemos sobre custo (microVM, dm-verity, PQC) vem de documentação de terceiros ou de **um** experimento pequeno (E1, `ssh-keygen`).
3. **Prioridade inflada.** Dos 85 requisitos, **47 são P0**, 33 P1 e 5 P2. É improvável que 55 % seja "indispensável". Diga o que cortaria.
4. **Híbrido por padrão.** Nossa regra é "sempre híbrido". A NSA não exige híbrido e o guia conjunto ASD/CISA/NSA chama o híbrido de **transitório**. Adotamos "híbrido agora, com plano de saída" (R-C0-19). Isso está certo?
5. **Selagem do disco que sobrevive a atualização (R-C0-25)** é um requisito **sem desenho**. O Flatcar admite que é frágil. Não sabemos se é viável com o nosso boot.
6. **Duas lacunas de cobertura conhecidas:** T-05 e T-06 (comportamento malicioso condicionado ao ambiente; comprometedor legítimo) só têm cobertura por um requisito P2 (R-C3-07, pesquisa).
7. **Leituras por imagem.** As páginas da NSA foram lidas **em imagem de PDF** (sem texto extraído). Datas conferidas **duas vezes**, mas **tabelas pequenas** podem conter erro de leitura.
8. **Fora do escopo declarado:** máquina **ligada e desbloqueada** nas mãos do atacante; ataques físicos ao TPM; firmware comprometido; canais laterais. Dizemos isso em [07](07-modelo-de-ameacas-v1.md). Falta algo que **deveria** estar dentro?
9. **Premissas de hardware:** x86-64 primeiro; **não verificamos** o remapeamento de interrupções do VT-d físico nem quais TPMs reais suportam as versões novas da especificação.
10. **Cripto própria:** nenhuma. Se algum texto sugere o contrário, é erro nosso.

## Perguntas específicas por pacote

Responda **só as que quiser**. Citar o trecho (arquivo e seção) ajuda mais que um parágrafo longo.

**A. Modelo de ameaças**
- Há adversário ou ativo **faltando**? Algum dos 10 adversários (X1 a X10) é irreal ou mal definido?
- As **mitigações** listadas bastam para o **resíduo** declarado? Algum resíduo está **subestimado**?
- A lista "Fora do escopo" esconde algo que um desenvolvedor comum **espera** que o sistema cubra?
- Qual ameaça você considera **a mais provável** e ela está bem tratada?

**B. Criptografia e PQC**
- ML-KEM-768 + X25519 e ML-DSA-65 + Ed25519 são **os parâmetros certos** para o perfil padrão? E o perfil CNSA 2.0 (ML-KEM-1024, ML-DSA-87)?
- Raiz offline com **SLH-DSA** e cadeia de boot **dupla**: é viável com UEFI e TPM de hoje? Onde quebra?
- Assinaturas compostas (rascunhos do IETF) são maduras o bastante para depender delas?
- O custo medido em E1 (chave pública de 1861 B contra 113 B; objeto de *commit* cerca de 11 vezes maior) **inviabiliza** algum uso?
- A "agilidade" e a "rotação de emergência" (R-C0-11, R-C0-16, R-C0-19) são testáveis como descritas?

**C. Isolamento e agentes**
- Landlock + seccomp + namespaces bastam para **código de dependência não confiável**? Quando exigir microVM?
- R-C1-15 (delegação **nunca amplia**) e R-C1-03 (revogação **transitiva**) são **implementáveis** no Linux, com processos comuns?
- Firecracker, Cloud Hypervisor, gVisor: nossa leitura das limitações (VFIO, vsock, `AF_UNIX` fora do Landlock, remapeamento de interrupções) está certa?
- O modelo de **agente como principal** (C5) ignora algum ataque de injeção de comando ou de **confused deputy** relevante hoje?

**D. Boot, atualização e build**
- R-C0-02, R-C0-03, R-C0-17, R-C0-24 e R-C0-25 formam **um desenho coerente**? Onde o atacante com acesso ao disco entra?
- Anti-rollback ancorado em TPM (R-C0-06): quais as armadilhas?
- R-C0-01 e R-C0-21 (reconstrução idêntica bit a bit e ferramenta pública de desafio): realistas para uma imagem com kernel, initrd e pacotes?
- Os níveis SLSA e as lacunas que declaramos (R-X-08) estão certos?

**E. Requisitos**
- Algum requisito é **impossível de testar** como escrito? Algum **contradiz** outro?
- Quais P0 você **rebaixaria**? Quais P1 e P2 **subiria**?
- Há requisito que **só descreve uma solução** e esconde o problema?

**F. Fontes e método**
- Alguma citação não bate com a fonte? Algum número está errado?
- Há fonte primária importante **ausente**? (Diga qual e por quê.)

## Como revisar

1. **Escolha um pacote** e leia a seção "Onde sabemos que somos mais fracos".
2. **Abra uma issue** com o modelo "Revisão externa" no GitHub (uma issue por ponto, ou uma por pacote com lista numerada). Se preferir, **comente no Discord** e passamos para issue com o seu consentimento.
3. Marque o **tipo** (erro factual, premissa fraca, ameaça faltando, requisito não testável, contradição, sugestão) e a **gravidade**: **o plano quebra** (algo central está errado), **corrigir antes do G0** ou **melhoria**.
4. Diga se tem **conflito de interesse** (por exemplo, trabalha em produto concorrente ou citado). Ter conflito **não desqualifica**; esconder desqualifica a revisão.
5. **Prazo sugerido:** 3 semanas depois da publicação do convite. Revisões depois disso **também** valem, só não entram na contagem do G0.

### Se o que você encontrou for **sensível**

Se a sua observação for um **ataque concreto e explorável** contra algo que existe (ou existirá) em código, **não abra issue pública**. Siga o [SECURITY.md](../../SECURITY.md). Falhas de **raciocínio do plano** (uma ameaça esquecida, uma premissa errada) **podem** ir em issue pública: ainda não há produto a explorar.

## O que fazemos com o que você enviar

- **Respondemos em até 14 dias**, em público, na própria issue, com uma de três palavras: **aceito** (e o que mudou, com *commit*), **parcial** (e o que ficou de fora e por quê) ou **recusado** (e por quê). Recusa **sem motivo escrito** não é permitida.
- Registramos tudo em [revisoes.md](revisoes.md), **incluindo o que nos desagradou**.
- **Crédito:** só com a sua **permissão**, no nome que você escolher (inclusive pseudônimo). Pode pedir para **não** aparecer.
- Mudanças nos documentos citam a issue no texto de revisão (como já fazemos com as aprovações).
- **Nunca** apagamos crítica. Se a issue estiver errada, respondemos e fechamos com explicação.

## Critério proposto para o G0

> **Proposta**, ainda **não adotada**: o responsável do projeto decide.

O portão G0 hoje diz só "revisão por pares". Para não ser vago, propomos:

- **Pelo menos 2 revisores independentes** por pacote **A (ameaças)**, **B (criptografia)** e **E (requisitos)**, e **1** por pacote **C**, **D** e **F**.
- **Nenhum revisor** pode ser mantenedor ou doador do projeto. Pelo menos **1 por pacote** vem de **fora da comunidade do Discord**.
- **Todo ponto "o plano quebra"** é respondido e, se aceito, corrigido **antes** do G0.
- O relatório do G0 lista **quantos** revisaram cada pacote, **o que** apontaram e **o que** fizemos, e **diz** o que **não** foi revisado.

Se não conseguirmos esse número de revisores, **o G0 não passa por isso**: o relatório diz que a revisão foi insuficiente, e **não** rebaixamos o critério por conveniência.

## Limites

- Este guia **não** foi testado com nenhum revisor real.
- O prazo de 3 semanas e os números do critério proposto são **nossa estimativa**.
- Os **tempos de leitura** por pacote são aproximações a partir do tamanho dos arquivos.
