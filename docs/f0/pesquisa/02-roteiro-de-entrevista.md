# Roteiro de entrevista (45 min)

> Regras: perguntar sobre **o que a pessoa fez**, não o que faria; não apresentar o AEGIS OS antes da parte 5; não induzir; silêncio é permitido; anotar palavras exatas.

## 0. Abertura (3 min)
- Apresentar o objetivo (entender como desenvolvedores trabalham e o que os incomoda), duração, gravação opcional, anonimato, direito de parar.
- Confirmar o consentimento (ver [03-consentimento.md](03-consentimento.md)).

## 1. Contexto (5 min)
1. Conte sobre o seu trabalho hoje: que tipo de projeto, que linguagens, sozinho ou em equipe?
2. Descreva a sua máquina de trabalho: sistema, o que roda nela, quantas máquinas usa.
3. Como começa um projeto novo na sua máquina? Do `git clone` até estar rodando, o que você faz?

## 2. Código de terceiros (10 min)
4. Lembre da última vez que instalou uma dependência que você **não** conhecia. O que fez antes de instalar? Aconteceu algo inesperado?
5. Já aconteceu de uma dependência, script ou ferramenta fazer algo que você não esperava? Conte o que houve e o que custou.
6. Onde ficam as suas credenciais (chaves SSH, tokens, `.env`)? Quem ou o quê na sua máquina poderia lê-las?
7. Você já usou `curl ... | sh` ou equivalente? Em que situação? O que sentiu?
8. Já teve uma credencial vazada ou um susto? Como resolveu e quanto tempo levou?

## 3. Agentes de IA (10 min)
9. Como você usa IA no código hoje? Em que tarefas, com que ferramentas?
10. Já deu a um agente acesso a arquivos, terminal ou rede? O que o fez dar? E o que o faria **não** dar?
11. Já aconteceu de um agente fazer algo que você não queria? O que fez depois?
12. Como você revisa o que o agente produziu? O que torna essa revisão difícil?

## 4. Erros e depuração (7 min)
13. Conte o último bug que levou mais de uma hora para entender. O que teria ajudado?
14. "Funciona na minha máquina": quando foi a última vez? Como resolveu?
15. Qual foi a última vez que algo irreversível deu errado (apagou, migrou, instalou)? O que gostaria de poder desfazer?

## 5. Reação à ideia (8 min)
Mostrar um parágrafo curto (cartão), sem nome de produto:
> "Um sistema operacional em que nenhum programa tem poder por padrão: dependências e agentes rodam isolados, qualquer mudança no projeto pode ser desfeita, e você vê o que aconteceu."

16. Com suas palavras, o que isso significa? O que seria útil, o que seria irritante?
17. Que coisa **faria você não usar**? (editor, Docker, jogos, hardware, tempo de adaptação)
18. Em que situação você usaria? (máquina principal, segunda máquina, VM, dual boot, apenas para projetos arriscados)
19. Quanto atrito aceitaria em troca de proteção? Dê exemplo (confirmar acessos, rede bloqueada por padrão).
20. Quem decidiria a adoção: você, o time, a empresa?

## 6. Priorização (3 min)
Entregar cartões das funções (D01–D18 em linguagem simples, **sem** níveis nem prazos) e pedir para escolher as 3 mais valiosas e a que **menos** importa, e dizer por quê.

## 7. Encerramento (2 min)
21. Algo que eu não perguntei e deveria?
22. Posso contatar para validar o que entendi? (opcional, separado dos dados)

---

## Folha de anotação (por entrevista)

| Campo | Valor |
|---|---|
| Código anônimo | E-01 |
| Perfil | (um dos 5) |
| Data | |
| Gravada? | sim/não |
| Incidente relatado | |
| Agentes: uso/limite | |
| Top 3 funções | |
| Função de menor valor | |
| Barreiras de adoção | |
| Citações (palavras exatas) | |

## Codificação inicial (a refinar na análise)

`INC` incidente · `CRED` credenciais · `CONF` confiança/medo · `AG` agentes · `REV` revisão · `ATR` atrito · `ADOC` adoção · `BARR` barreira · `DOR-x` dor ligada a D0x.
