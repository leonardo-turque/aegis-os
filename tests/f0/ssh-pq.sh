#!/usr/bin/env bash
# Experimento F0-E1: o OpenSSH 10.6 gera, assina e verifica com ssh-mldsa44-ed25519?
# Uso: tests/f0/ssh-pq.sh /caminho/do/openssh-10.6p2   (diretório já compilado com
#   ./configure --without-openssl && make ssh ssh-keygen sshd sshd-session sshd-auth)
# Só usa chaves de teste, em diretório temporário, sshd em 127.0.0.1 sem privilégios.
set -u
K=${1:?informe o diretório do OpenSSH compilado}
T=$(mktemp -d); trap 'kill "$(cat "$T/sshd.pid" 2>/dev/null)" 2>/dev/null; rm -rf "$T"' EXIT
PORT=$((20000 + RANDOM % 20000)); ok=0; falha=0
t() { # descrição, esperado (0=sucesso, 1=falha), comando...
  local d=$1 e=$2; shift 2
  "$@" >"$T/out" 2>&1; local r=$?; [ $r -ne 0 ] && r=1
  if [ "$r" = "$e" ]; then ok=$((ok+1)); echo "ok    $d"; else falha=$((falha+1)); echo "FALHA $d"; sed 's/^/      /' "$T/out" | head -5; fi
}
cd "$T"; echo "mensagem" > msg
t "gera chave ssh-mldsa44-ed25519"            0 "$K/ssh-keygen" -q -t ssh-mldsa44-ed25519 -N "" -f chave
t "gera segunda chave"                        0 "$K/ssh-keygen" -q -t ssh-mldsa44-ed25519 -N "" -f outra
t "assina (-Y sign)"                          0 "$K/ssh-keygen" -Y sign -f chave -n aegis msg
echo "dev@x $(cat chave.pub)" > permitidos; echo "x@y $(cat outra.pub)" > outros
t "verifica assinatura válida"                0 sh -c "'$K/ssh-keygen' -Y verify -f permitidos -I dev@x -n aegis -s msg.sig < msg"
t "rejeita mensagem adulterada"               1 sh -c "echo outra | '$K/ssh-keygen' -Y verify -f permitidos -I dev@x -n aegis -s msg.sig"
t "rejeita namespace errado"                  1 sh -c "'$K/ssh-keygen' -Y verify -f permitidos -I dev@x -n outro -s msg.sig < msg"
t "rejeita outra chave"                       1 sh -c "'$K/ssh-keygen' -Y verify -f outros -I x@y -n aegis -s msg.sig < msg"
t "CA PQ emite certificado de usuário"        0 "$K/ssh-keygen" -q -s chave -I id -n dev -V +1d outra.pub
# commit assinado pelo git
export HOME=$T/h GIT_CONFIG_GLOBAL=$T/h/.gitconfig GIT_CONFIG_NOSYSTEM=1; mkdir -p h repo; cd repo; git init -q -b main .
git config user.name T; git config user.email dev@x; git config gpg.format ssh; git config gpg.ssh.program "$K/ssh-keygen"
git config user.signingkey "$T/chave.pub"; git config gpg.ssh.allowedSignersFile "$T/permitidos"; echo a > a; git add a
t "git commit -S com a chave PQ"              0 git commit -q -S -m teste
t "git verify-commit aceita"                  0 git verify-commit HEAD
git cat-file commit HEAD | sed 's/teste/ALTERADO/' > c; N=$(git hash-object -t commit -w c)
t "git verify-commit rejeita commit alterado" 1 git verify-commit "$N"
cd "$T"
# login ssh de ponta a ponta
cat > sshd_config <<EOC
ListenAddress 127.0.0.1
Port $PORT
HostKey $T/host
PidFile $T/sshd.pid
AuthorizedKeysFile $T/authorized_keys
PasswordAuthentication no
PubkeyAcceptedAlgorithms ssh-mldsa44-ed25519
HostKeyAlgorithms ssh-mldsa44-ed25519
KexAlgorithms mlkem768x25519-sha256
StrictModes no
SshdSessionPath $K/sshd-session
SshdAuthPath $K/sshd-auth
EOC
"$K/ssh-keygen" -q -t ssh-mldsa44-ed25519 -N "" -f host; cp chave.pub authorized_keys
"$K/sshd" -f sshd_config -E "$T/sshd.log"; sleep 1
echo "[127.0.0.1]:$PORT $(cut -d' ' -f1,2 host.pub)" > known_hosts
"$K/ssh-keygen" -q -t ssh-mldsa44-ed25519 -N "" -f falso; echo "[127.0.0.1]:$PORT $(cut -d' ' -f1,2 falso.pub)" > kh_falso
S() { "$K/ssh" -p "$PORT" -F /dev/null -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o PreferredAuthentications=publickey \
  -o PubkeyAcceptedAlgorithms=ssh-mldsa44-ed25519 -o HostKeyAlgorithms=ssh-mldsa44-ed25519 -o KexAlgorithms=mlkem768x25519-sha256 -o ConnectTimeout=5 "$@" 127.0.0.1 true; }
t "ssh: login com troca ML-KEM+X25519 e chaves PQ"  0 S -o UserKnownHostsFile="$T/known_hosts" -i chave
t "ssh: recusa chave de usuário não autorizada"     1 S -o UserKnownHostsFile="$T/known_hosts" -i outra
t "ssh: recusa chave de host trocada"               1 S -o UserKnownHostsFile="$T/kh_falso" -i chave
echo; echo "$ok ok, $falha falha(s)"; [ "$falha" = 0 ]
