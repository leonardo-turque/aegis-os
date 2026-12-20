# Questionário público (≈ 10 min)

> Pronto para ser colado em uma ferramenta de formulários. **Não coletar nome, e-mail, IP ou empresa.** Mostrar o [termo de consentimento](03-consentimento.md) na primeira tela. Traduzir para inglês antes de abrir ao público internacional. Ainda **não publicado**.

## A. Perfil (opcional em tudo)
1. Há quantos anos você programa profissionalmente? (menos de 2 · 2–5 · 5–10 · mais de 10)
2. Principal atividade: mantenedor de código aberto · produto/empresa · segurança/infra · consultoria/freelance · estudante · outro
3. Linguagens que mais usa (múltipla): Rust · JavaScript/TypeScript · Python · Java/Kotlin · Go · C/C++ · outra
4. Sistema principal de trabalho: Linux · macOS · Windows · WSL · outro
5. Trabalha sozinho ou em equipe? (sozinho · 2–10 · mais de 10)

## B. Código de terceiros e credenciais
6. Com que frequência você instala dependências que não conhece bem? (diariamente · semanalmente · mensalmente · raramente)
7. O que você faz antes de instalar uma dependência nova? (múltipla): nada · olho estrelas/downloads · leio o código · uso ferramenta de análise · instalo em contêiner/VM · outro
8. Onde ficam suas credenciais? (múltipla): arquivo `.env` no projeto · variáveis de ambiente do shell · gerenciador de senhas · chaveiro do sistema · token com expiração curta · outro
9. Já teve credencial vazada, dependência suspeita ou ataque à sua máquina/CI? (nunca · quase · sim, sem prejuízo · sim, com prejuízo)
10. Se sim, quanto tempo levou para resolver? (horas · dias · semanas · não resolvi)
11. Você já usou `curl | sh` ou equivalente para instalar algo? (nunca · já · frequentemente)

## C. Agentes de IA
12. Com que frequência você usa agentes de IA que leem/alteram arquivos ou executam comandos? (nunca · raramente · semanal · diária)
13. Que acesso você já deu a um agente? (múltipla): leitura de arquivos · escrita · terminal · rede · credenciais · nada disso
14. O que mais **impede** você de dar mais autonomia? (múltipla): erro de código · medo de vazar segredo · medo de apagar coisas · custo · dificuldade de revisar · política da empresa · nada
15. Um agente já fez algo que você não queria? (nunca · sim, pequeno · sim, grave)

## D. Dores (ranking)
16. Marque até **3** que mais lhe custam tempo ou preocupação:
 - Dependências ou scripts de terceiros rodando com todo o meu acesso
 - Segredos e credenciais ao alcance de qualquer processo
 - Agentes de IA sem limites claros nem como desfazer
 - Ações irreversíveis (migração, instalação, apagar)
 - "Funciona na minha máquina"
 - Não saber por que algo quebrou nem o que rodou
 - Não saber se o que está em produção é o que construí
 - Configurar segurança toma tempo
 - Preparar a máquina de um colega novo
 - Outra (texto livre)

## E. Funções (importância e uso)
Para cada função, em linguagem simples (escala: 1 inútil · 2 · 3 · 4 · 5 essencial):
17. Instalar dependências em quarentena e ver o que fizeram antes de aceitá-las
18. Segredos que o código nunca vê, só usa por meio de um intermediário
19. Desfazer qualquer mudança do projeto (inclusive banco local) com um comando
20. Perguntar ao sistema "por que isso quebrou?" e ver a cadeia de eventos
21. Agente de IA que trabalha em uma cópia, com orçamento, e devolve um diff com a origem de cada trecho
22. Ambiente exato do projeto em qualquer máquina, sem instalação global
23. Reproduzir localmente uma falha do CI
24. Relatório de uso de criptografia vulnerável a computadores quânticos no meu projeto
25. Ambiente descartável que abre em menos de 1 segundo

## F. Adoção
26. Você usaria um sistema com essas funções? (não · em VM · segunda máquina · dual boot · máquina principal)
27. O que **faria você não usar**? (múltipla): meu editor/ferramenta não roda · jogos · hardware · Docker · tempo de adaptação · raiz imutável · confirmar permissões · outro
28. Quanto atrito aceitaria por proteção? (nenhum · pouco, só na 1ª vez · moderado · bastante)
29. Quem decide o seu sistema de trabalho? (eu · meu time · minha empresa)
30. Você está disposto a **testar uma versão alfa** e dar retorno? (sim · talvez · não) — *esta pergunta só liga a contato se a pessoa fornecer um canal separado.*

## G. Livre
31. Qual a pior dor do seu dia que nenhuma ferramenta resolveu? (texto livre)
32. O que você acrescentaria ao projeto?

---

### Notas para quem for publicar
- Mostrar no topo a quem pertence a pesquisa, que é voluntária e anônima.
- Amostra autosselecionada: dizer isso nos resultados.
- Não perguntar sobre "apoio financeiro" no mesmo formulário (evita viés e mistura pesquisa com doação).
- Piloto com 3 pessoas antes de abrir.
