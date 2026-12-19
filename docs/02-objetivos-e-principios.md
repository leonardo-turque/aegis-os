# Objetivos, não objetivos e princípios

## Objetivos

| # | Objetivo | Como saberemos |
|---|---|---|
| O1 | Eliminar autoridade ambiente para processos gerenciados | Teste de dependência maliciosa não lê segredos nem sai pela rede |
| O2 | Tornar o estado do projeto transacional | Demonstração: agente + instalação + migração, desfeitos com um comando |
| O3 | Tornar o que aconteceu consultável e reproduzível | "Por que quebrou" responde com arquivo, processo, rede e commit; falha de CI reproduzida localmente |
| O4 | Exigir proveniência do que roda no sistema | Imagem reprodutível por terceiros; binários do sistema com atestado verificável |
| O5 | Tratar agentes de IA como principais com limites | Agente só age no fork do projeto, com orçamento e registro |
| O6 | Base criptográfica híbrida pós-quântica | Identidade, assinatura e atualização com algoritmo clássico + PQC |
| O7 | Ser a máquina diária de desenvolvimento | Time usa o Cloister no trabalho real por 6 meses antes do 1.0 |

## Não objetivos (por enquanto)

- Distro de uso geral (jogos, multimídia, escritório).
- Suporte a ARM, RISC-V ou hardware exótico antes de x86-64 estável.
- Núcleo próprio ou micronúcleo. Avaliado depois, com dados, não antes.
- Competir com Kubernetes, Nix ou Docker. Interoperar.
- Criar criptografia própria. Nunca.

## Princípios

1. **Segurança verificável, não prometida.** Cada afirmação aponta para um teste, uma prova ou uma lista de limites.
2. **Nada de autoridade por padrão.** O caminho fácil é o seguro.
3. **Reprodutível ou não existe.** Build, imagem e ambiente.
4. **Núcleo de confiança pequeno.** O que precisa ser confiável é pequeno, em Rust sempre que possível e especificado formalmente quando crítico.
5. **Cripto só auditada.** Usamos implementações revisadas (liboqs, aws-lc, RustCrypto, OpenSSL 3.5+), sempre em modo híbrido e com agilidade de algoritmo.
6. **Transparência radical.** Modelo de ameaças, orçamento e resultados de auditoria são públicos, inclusive os desfavoráveis.
7. **O desenvolvedor não digita chave longa nem configura segurança para começar.** Automatizar o fluxo, verificar em VM e mostrar a prova.
8. **Honestidade sobre o estado.** Documentação diz o que existe hoje, o que está em desenvolvimento e o que é só plano.
9. **Aberto por padrão.** Código sob Apache-2.0; decisões em ADR públicos.
