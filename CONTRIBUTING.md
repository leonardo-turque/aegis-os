# Contribuindo

O projeto está na fundação. O trabalho mais útil agora:

- **Revisão dos documentos** em `docs/`: erros técnicos, premissas fracas, riscos esquecidos. Veja o [guia de revisão externa](docs/f0/revisao-externa.md) (pacotes, perguntas e formulário de issue) ou comente no Discord.
- **Spikes do M0**: sistema de build (Yocto/OpenEmbedded, Buildroot ou ferramenta própria), kernel endurecido, boot em QEMU com Secure Boot e vTPM.
- **Especificação formal** do modelo de capabilities (TLA+ ou Lean).
- **Criptografia**: revisão do plano híbrido PQC, por criptógrafos.

## Regras

1. Decisões técnicas relevantes viram ADR em `docs/adr/` (abra um pull request).
2. Nada de criptografia própria. Use bibliotecas auditadas e sempre em modo híbrido.
3. Toda afirmação de segurança aponta para um teste ou uma limitação declarada.
4. Código novo vem com teste. Rust sem `unsafe`, salvo justificativa escrita.
5. Seja honesto sobre o estado: documentação diz o que existe, o que está em desenvolvimento e o que é só plano.

## Vulnerabilidades

Não abra issue pública. Veja [SECURITY.md](SECURITY.md).

## Conversa

Discord: https://discord.gg/bk5wGMVUGd
