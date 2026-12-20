# Ponto de partida

Honestidade primeiro: **hoje não existe uma distro AEGIS OS.** O nome passou por Cloister e Oriel em 2026-12-19/20 e voltou a AEGIS OS (ver [ADR-001](adr/001-nome.md)). Existe um protótipo do Sprint 0 (até 2026-12-15) feito sobre o Fedora Silverblue, que serviu para aprender e que agora é tratado como **descartável**.

## O que o Sprint 0 provou (em VM, não em PC físico)

- Validação de manifesto de projeto e plano sem execução, em CLI Rust.
- Worker em contêiner rootless, com leitura cruzada e saída de rede negadas.
- Disco LUKS2 selado ao TPM com a medição do boot (GRUB, kernel, initrd e linha de comando), incluindo o teste do ataque ao initrd.
- Atualização assinada de imagem, com falha e rollback.
- Harness de testes em VM com relatório automático.
- Um defeito de ambiente de teste (TPM virtual recusando o disco por `io_uring` do QEMU) diagnosticado e contornado.

## O que não existe

- Distro própria, mídia de instalação própria, interface gráfica.
- Teste em PC físico.
- Modelo de capabilities, camada transacional, proveniência, causalidade, agentes.
- O nome AEGIS OS colide com projetos existentes (ver [ADR-001](adr/001-nome.md)); a mitigação é usar sempre "AEGIS OS by Caedral" e fazer busca formal de marca antes do lançamento.

## O que reaproveitamos e o que descartamos

| Do Sprint 0 | Destino |
|---|---|
| Ideias e testes de selagem ao boot medido (`aegis-selo`, nome do Sprint 0) | Reaproveitar o desenho; reimplementar na imagem própria (C0) |
| Harness de testes em VM (QEMU, swtpm, relatórios) | Reaproveitar como base da infraestrutura de testes |
| CLI Rust e validador de manifesto | Reaproveitar como semente da CLI e do formato de manifesto de projeto |
| Imagem sobre Fedora Silverblue, `rpm-ostree`, `bootc` | Descartar: a base passa a ser distro própria |
| Instalador específico do Fedora | Descartar |

O código do Sprint 0 está no histórico do git (branch `aegis`, nome do Sprint 0; commits `2b14271`, `f05379c`, `2e64f96` do repositório da Caedral) e será migrado seletivamente.

## Onde começamos de fato

**Marco M0 (3 meses):** spike de sistema de build, primeira imagem própria que inicia em VM, ADRs fundadores (base, build, criptografia, formato de manifesto), repositório público, documentos e especificação formal do modelo de capabilities. Detalhes em [06-roadmap.md](06-roadmap.md).

Primeiro passo concreto, sem dinheiro: um kernel Linux LTS e um espaço de usuário mínimo, construídos por receita reprodutível, iniciando em QEMU/UEFI com Secure Boot e vTPM, com o teste de boot automatizado em CI.
