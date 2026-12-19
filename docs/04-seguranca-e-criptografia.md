# Segurança e criptografia

## Posição

Não prometemos "infalível". Nenhum sistema é. Prometemos **segurança verificável**: o que provamos, o que testamos, o que não cobrimos e como qualquer pessoa confere.

## Modelo de ameaças (resumo; versão completa será um documento próprio no M0)

**No escopo:**
- Dependência ou ferramenta de build maliciosa executando na máquina do desenvolvedor.
- Agente de IA que erra, é enganado (injeção de prompt) ou age além do pedido.
- Vazamento de segredos por arquivos, variáveis de ambiente e logs.
- Adulteração da imagem do sistema, do boot ou das atualizações.
- Roubo físico do dispositivo desligado.
- Adversário que grava tráfego hoje para decifrar com computador quântico no futuro ("colher agora, decifrar depois").

**Fora do escopo declarado (por enquanto):**
- Falhas de hardware e firmware não mitigáveis por medição (ex.: ataques sofisticados a firmware).
- Atacante com execução de código no kernel. Reduzimos a superfície, mas o Linux continua monolítico.
- Adversário com acesso físico à máquina ligada e desbloqueada.
- Engenharia social contra o próprio usuário.

## Criptografia pós-quântica

### Regra de ouro: sempre híbrido

Algoritmos pós-quânticos são **acreditados** seguros, não provados. O SIKE, finalista do processo do NIST, foi quebrado em 2022 com um computador comum. Por isso, em qualquer lugar que usarmos PQC, ele vem **combinado** com um algoritmo clássico consolidado: o atacante precisa quebrar os dois.

| Uso | Esquema proposto |
|---|---|
| Troca de chaves | ML-KEM-768 (FIPS 203) + X25519 |
| Assinaturas de uso geral | ML-DSA-65 (FIPS 204) + Ed25519 (composta) |
| Chaves raiz e de atualização de longa duração | SLH-DSA (FIPS 205, baseada em hash) como opção conservadora, além do par acima |
| Cifra do disco e dados | AES-256 (simétrica; 256 bits é considerado seguro contra ataques quânticos conhecidos) |
| TLS | OpenSSL 3.5 ou posterior, que já inclui ML-KEM, ML-DSA e SLH-DSA |

Os parâmetros finais saem de um ADR no M0, revisado por criptógrafo externo.

### Agilidade de algoritmo

Formatos de chave, assinatura e atestado carregam identificador de algoritmo e permitem rotação. Trocar um algoritmo quebrado não pode exigir reescrever o sistema.

### O que nunca faremos

- Implementar primitivas criptográficas por conta própria.
- Usar PQC sem o par clássico.
- Guardar chave privada de longa duração em disco sem proteção de hardware ou cifra.

## Como "segurança extrema com testes" se faz

| Camada | Prática |
|---|---|
| Código crítico | Rust, `unsafe` mínimo e justificado, núcleo de confiança pequeno |
| Especificação | Modelo de capabilities e protocolo de transações descritos em TLA+ (ou Lean) com as propriedades-chave verificadas |
| Cripto | Bibliotecas auditadas; testes de vetores oficiais (KATs do NIST); testes de tempo constante |
| Testes automáticos | Testes de propriedade, fuzzing contínuo (cargo-fuzz, syzkaller para interfaces de kernel), sanitizers, injeção de falhas em VM |
| Ataque simulado | Suíte permanente de "dependência maliciosa" e "agente hostil" executada a cada versão; cada tentativa de fuga vira regressão |
| Build | Reprodutível, assinado, com SBOM |
| Revisão externa | Auditoria independente de segurança e de criptografia antes do beta público; resultados publicados na íntegra |
| Programa de recompensa | Aberto no beta público |
| Resposta a incidentes | Política em `SECURITY.md`, contato dedicado e prazo de resposta público |

## Verdade sobre prova formal

Prova formal cobre a **especificação** e partes pequenas do código, não o sistema inteiro. Diremos sempre o que foi verificado e o que não foi. Uma prova de modelo não substitui teste, e teste não substitui auditoria.
