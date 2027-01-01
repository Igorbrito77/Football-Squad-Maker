# Spec 001: Montar, salvar e compartilhar um squad

Status: aprovada

Aprovada em 01/01/2027, com a lista de jogadores e as sugestões das perguntas P2 e P3.

Versão curta do processo: este arquivo traz as regras, a base técnica e as fases. Não há um `plan.md` separado.

## Motivação
O projeto parou em agosto de 2023, antes da função principal. Dá para escolher jogadores, mas o orçamento não é conferido,
nada é salvo e a tela de squads montados mostra uma lista fixa.

O objetivo é terminar o jogo e colocá-lo em um endereço público, para que qualquer pessoa jogue sem instalar nada.

## Conceitos
| Termo | O que é |
|---|---|
| Squad | Time de 5 jogadores diferentes que custa no máximo R$ 10 |
| Saldo | R$ 10 menos o preço dos jogadores já escolhidos |
| Vaga | Lugar do squad ainda sem jogador |
| Código | Texto sorteado que identifica um squad salvo e aparece no link dele |

## Fora do escopo
- Login, e editar ou apagar um squad salvo.
- Lista pública, busca, ranking e votação de squads.
- Posições em campo e formação tática.
- Cadastrar jogador ou mudar preço pela tela.
- Fotos de jogadores e escudos de clubes.
- Imagem de prévia do squad ao enviar o link em redes sociais.

## Regras de negócio

### Jogadores
- **RN01 -** São 25 jogadores, 5 em cada preço, de R$ 1 a R$ 5. Eles ficam no banco, e a tela os recebe da API. (P1)
- **RN02 -** O cartão do jogador mostra uma camisa desenhada, o nome e o preço, sem foto.

### Montagem
- **RN03 -** A tela mostra os jogadores agrupados por preço, as 5 vagas, o saldo e o preço máximo da próxima escolha.
- **RN04 - QUANDO** a pessoa escolhe um jogador **ENTÃO** ele ocupa uma vaga, e o saldo muda na hora. **QUANDO** ela clica
  em um jogador já escolhido **ENTÃO** ele sai, e o valor volta ao saldo.
- **RN05 -** O preço máximo da próxima escolha é o saldo menos R$ 1 para cada uma das outras vagas abertas. Jogador mais caro
  que isso fica bloqueado, e a tela explica o motivo. Assim, sempre dá para completar o squad.
- **RN06 -** O squad não precisa gastar os R$ 10.
- **RN07 - ENQUANTO** faltar jogador ou nome do squad **ENTÃO** não dá para salvar, e a tela diz o que falta.

### Salvar
- **RN08 -** O squad tem um nome de 3 a 30 caracteres, sem contar espaços nas pontas. É o único dado que a pessoa digita.
- **RN09 - SE** o squad não tiver exatamente 5 jogadores, tiver jogador repetido ou inexistente, passar de R$ 10 ou tiver nome
  inválido **ENTÃO** a API recusa, diz o motivo e não grava nada. Ela usa os preços do banco, nunca os enviados pela tela.
- **RN10 - QUANDO** o squad é salvo **ENTÃO** a pessoa vai para a página dele. Clicar duas vezes em salvar grava um só.

### Link e squads montados
- **RN11 -** Cada squad tem uma página própria, com nome, jogadores, preço de cada um, total e um botão que copia o link.
  Quem recebe o link vê a mesma página, em qualquer aparelho.
- **RN12 -** O código é sorteado e não segue uma sequência. A API **NUNCA** lista squads de quem não informa o código.
  Como não há login, uma lista pública deixaria qualquer um publicar o que quisesse no site.
- **RN13 -** "Squads montados" mostra os 20 mais recentes salvos naquele navegador, do mais novo para o mais antigo, mesmo
  depois de recarregar. Sem nenhum, a tela convida a montar o primeiro.
- **RN14 - SE** o código não existir **ENTÃO** a página diz que o squad não foi encontrado e oferece montar um.

### Erros e acesso
- **RN15 - SE** a API não responder **ENTÃO** a tela avisa e permite tentar de novo, sem perder as escolhas nem o nome.
- **RN16 -** As telas funcionam a partir de 320 px de largura, sem rolagem lateral, e também só com o teclado. Escolhido e
  bloqueado não se distinguem apenas pela cor.

### Site publicado
- **RN17 -** O front e a API atendem no mesmo endereço HTTPS. Abrir o link de um squad ou recarregar qualquer tela funciona.
- **RN18 - SE** a mesma origem (IP) salvar mais de 20 squads em uma hora **ENTÃO** a API recusa os seguintes, e a tela pede
  para esperar.
- **RN19 -** As páginas de squad pedem aos buscadores para não aparecer nos resultados.
- **RN20 -** O endereço de conexão do banco **NUNCA** aparece no repositório, na imagem, na resposta da API ou no que vai para
  o navegador. Erro inesperado recebe uma mensagem genérica, e o detalhe fica no log.

## Critérios de aceite
- **CA01 (RN01, RN03): abrir a montagem.** Com o banco recém-criado, a tela mostra 5 grupos de 5 jogadores, 5 vagas, saldo de
  R$ 10 e todos liberados.
- **CA02 (RN04, RN05): escolher um craque.** Ao escolher um jogador de R$ 5, o saldo vai a R$ 5, e só os de R$ 1 e R$ 2 ficam
  liberados. Ao retirá-lo, tudo volta ao começo.
- **CA03 (RN05): chegar ao limite.** Com um de R$ 4 e um de R$ 3, só os de R$ 1 ficam liberados, e dá para completar o squad
  com total de R$ 10.
- **CA04 (RN06, RN07, RN08): liberar o salvar.** Com 5 jogadores de R$ 1 e nome válido, dá para salvar. Com 4 jogadores, ou
  com um nome só de espaços, não dá, e a tela diz o que falta.
- **CA05 (RN09): recusar na API.** Chamadas diretas com 4 jogadores, 6 jogadores, um repetido, um inexistente, total de R$ 11 e
  nome de 2 caracteres recebem status 400, cada uma com seu motivo. Nenhum squad é gravado.
- **CA06 (RN09): preço forjado.** Uma chamada com total real de R$ 11 que informa preços menores também é recusada.
- **CA07 (RN10, RN11): salvar e compartilhar.** Depois de salvar, o link copiado abre o mesmo squad em outro navegador.
  Dois cliques seguidos em salvar gravam um squad.
- **CA08 (RN12, RN14): código errado.** Pedir squads sem código não devolve nenhum. Um código inexistente recebe 404 e mostra
  a tela da RN14.
- **CA09 (RN13): squads montados.** Depois de salvar dois squads e recarregar, os dois aparecem, com o mais novo primeiro. Em
  outro navegador, a lista está vazia.
- **CA10 (RN15): API fora do ar.** Com 5 escolhidos e a API parada, salvar mostra o aviso e mantém tudo. Com a API de volta,
  tentar de novo salva.
- **CA11 (RN02, RN16): telas.** Conferidas em 1280, 768, 375 e 320 px, sem rolagem lateral. Dá para montar e salvar só com o
  teclado.
- **CA12 (RN17 a RN20): imagem de produção.** Na máquina local, um link direto abre, o 21º squad da mesma origem em uma hora
  recebe 429, a página de squad traz `noindex`, e um erro forçado não mostra detalhes do banco.
- **CA13 (RN17): site no ar.** No endereço público, depois de o servidor dormir, dá para montar, salvar e abrir o link em outro
  aparelho.
- **CA14: começar do zero.** Em uma cópia nova do repositório, `docker compose up` sobe banco, API e front, seguindo só o README.

## Base técnica
- **Pastas e rotas:** continuam `front/` e `api/`, com `/`, `/criar-squad` e `/squads`. Entra `/squads/:codigo`.
- **Front:** React com TypeScript e Vite, no lugar do Create React App, que foi descontinuado.
- **API:** Express com TypeScript, Knex e PostgreSQL. O banco passa a ser criado por migrations, que também servem ao publicado.

  | Rota | O que faz |
  |---|---|
  | `GET /api/jogadores` | Jogadores, orçamento, tamanho do squad e do nome. A regra da tela usa esses números, sem repeti-los no código |
  | `POST /api/squads` | Confere a RN09, grava e devolve o código |
  | `GET /api/squads?codigos=a,b` | Squads dos códigos informados, no máximo 20. Ignora os que não existem |
  | `GET /api/squads/:codigo` | Um squad, ou 404 |

- **Banco:** `jogador` perde a coluna `foto`. Entram `squad` (código, nome, data) e `squad_jogador`, que não aceita o mesmo
  jogador duas vezes no squad.
- **Navegador:** guarda só os códigos dos squads salvos nele.
- **Portas locais:** front 5173, API 3050 e banco 5434, abertas só para a própria máquina.
- **Testes:** regra de orçamento, rotas com um PostgreSQL de verdade e telas de montagem e de squads. Um `scripts/check.sh`
  roda tipos, lint, build e testes, como no Cardápio.
- **Publicação:** uma imagem com o front e a API, no Render, e o banco no Neon. Parte das decisões do plano 010 do lab-claude,
  sem a parte de fotos.
- **O que sai:** fotos e links de `fill_tables.sql`, `Makefile`, nomes `api_faculdade`, rota comentada de alunos,
  `express.static(".")` e as dependências `i`, `npm` e `react-switch`.
- **Branch `integracao_front_api`:** não será juntado, porque a tela que ele muda será refeita. Continua no GitHub.

## Fases
Cada fase termina com o `check.sh` verde e a sua revisão. As fases 1 a 4 foram feitas em 01/01/2027. Falta a 5.

1. **Base:** Vite, TypeScript, Docker, migrations, os 25 jogadores e a limpeza do que sai. (RN01)
2. **API:** rotas, regra de orçamento e testes. (RN08, RN09, RN12 | CA05, CA06, CA08 na API)
3. **Telas:** início, montagem, página do squad e squads montados. (RN02 a RN07, RN10, RN11, RN13 a RN16 | CA01 a CA04,
   CA07, CA08 na tela, CA09 a CA11)
4. **Produção e README:** imagem única, limite por origem e README em inglês e português, com prints. (RN17 a RN20 | CA12, CA14)
5. **Publicar:** você cria as contas e os serviços no Render e no Neon; depois conferimos juntos. (CA13)

## Perguntas respondidas
- [x] **P1 - Quais são os jogadores?** Estes. Em **negrito**, os que já apareciam no projeto de 2023.

  | Preço | Jogadores |
  |---|---|
  | R$ 5 | **Messi**, **C. Ronaldo**, **Ronaldinho Gaúcho**, **Maldini**, **Romário** |
  | R$ 4 | **Pirlo**, **Neymar**, **Ibrahimović**, **Rooney**, **Baresi** |
  | R$ 3 | **Gamarra**, Seedorf, Drogba, Nedvěd, Juninho Pernambucano |
  | R$ 2 | Forlán, Valderrama, Petković, Hulk, Higuita |
  | R$ 1 | Loco Abreu, Túlio Maravilha, Vampeta, Obina, Aloísio Chulapa |

- [x] **P2 - Manter o crédito a Isabel Sales?** O nome estava em `api/config/pg_connection.js`, que foi reescrito do zero.
  Não vai para o arquivo novo. O crédito continua no histórico do Git.
- [x] **P3 - As fotos podem ficar no histórico do Git?** Sim. Elas saem da versão atual, mas os commits antigos ainda as
  mostram. Tirar de lá exigiria reescrever o histórico e forçar o push.
