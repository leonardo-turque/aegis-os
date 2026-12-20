# Experimentos da F0

Testes práticos que **respondem perguntas em aberto** dos relatórios. Cada um tem script reproduzível em [`tests/f0/`](../../tests/f0/) e registra o que **não** foi coberto.

## E1 — `ssh-keygen` do OpenSSH 10.6 com assinatura híbrida pós-quântica (2026-12-20)

**Pergunta (relatório 06, D13):** o OpenSSH 10.6 gera, assina e verifica de ponta a ponta com `ssh-mldsa44-ed25519`, inclusive em commit do git e em login ssh?

**Resposta: sim.** Script: [`tests/f0/ssh-pq.sh`](../../tests/f0/ssh-pq.sh): **14 de 14 verificações passam** com o OpenSSH 10.6p2 compilado. Controle negativo: com o OpenSSH 10.2 do sistema (Ubuntu) o mesmo script **falha** logo na geração da chave ("unknown key type"), então o teste distingue.

| Verificação | Resultado |
|---|---|
| Gerar chave `ssh-mldsa44-ed25519` | ok |
| `ssh-keygen -Y sign` e `-Y verify` | ok |
| Rejeitar mensagem adulterada, namespace errado, outra chave | ok (as 3 falham como devem) |
| CA com chave PQ emitindo certificado de usuário (`ssh-mldsa44-ed25519-cert`) | ok |
| `git commit -S` com `gpg.format=ssh` e `git verify-commit` | ok; commit alterado é rejeitado |
| Login ssh com troca `mlkem768x25519-sha256`, chave de host e de usuário PQ | ok |
| Recusar chave de usuário não autorizada; recusar chave de host trocada | ok |

**Custo medido** (uma máquina, 20 execuções, inclui iniciar o processo; **não é benchmark**):

| | Ed25519 | ML-DSA-44 + Ed25519 |
|---|---|---|
| Chave pública | 113 bytes | **1 861 bytes** |
| Arquivo de assinatura | 290 bytes | **5 361 bytes** |
| Objeto de commit assinado (commit vazio de teste) | 491 bytes | **5 616 bytes** (≈ 11×) |
| Assinar / verificar | ≈ 8 ms / 3 ms | ≈ 11 ms / 2 ms |

**Leitura.** A parte lenta não é a criptografia, é iniciar o processo. O custo real é **tamanho**: cada commit assinado ganha ≈ 5 KB. Em repositório com 100 mil commits assinados são ≈ 500 MB a mais antes da compressão (**estimativa por multiplicação, não medida**). Isso entra no ADR de criptografia e em D13 (assinar commits só em ramos de publicação, ou aceitar o custo).

**Decisão para D13:** integrar o que existe (o `ssh-keygen` já faz o trabalho), sem formato próprio. O parâmetro é ML-DSA-44; a escolha entre 44 e 65 continua no ADR.

**O que o experimento NÃO cobre**
- Compilado **sem OpenSSL** (`--without-openssl`; faltavam os cabeçalhos do OpenSSL na máquina). O ML-DSA vem embutido no código do OpenSSH (libcrux), então o teste vale para ele; um pacote de distro com OpenSSL **não foi testado** (RSA/ECDSA ficam fora deste teste).
- Tarball do OpenSSH 10.6p2 com assinatura GPG conferida (chave de release de Damien Miller, obtida do mesmo servidor do tarball: prova integridade, **não** a identidade da pessoa).
- Compatibilidade com GitHub, GitLab e `ssh-agent`: **não testada** (verificação de assinatura de commit nesses serviços provavelmente ainda não aceita esse tipo de chave; **verificar** antes de prometer).
- O sshd rodou sem privilégios em `127.0.0.1`, sem separação de privilégios de produção.
- Segurança do próprio algoritmo: não avaliada aqui. O rascunho da composição é `draft-miller-sshm-mldsa44-ed25519-composite-sigs-00` (nome citado no código; **rascunho, não lido**).
- Compilação exigiu `-include stdlib.h` ao compilar o `sshd` sem OpenSSL (falta de `#include` em `auth-passwd.c` nesse modo; sem alteração do código-fonte).
