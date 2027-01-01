# ⚽ Football Squad Maker

[English](README.md) · **Português**

Um jogo em que você monta um squad de cinco jogadores com um orçamento de R$ 10. Os craques custam até R$ 5, então levar um deles significa completar o time com jogadores mais baratos. Você salva o squad e compartilha por um link, sem criar conta.

<img src="docs/prints/montagem.webp" width="800" alt="Tela de montagem: dois jogadores escolhidos, saldo de R$ 3 e os jogadores de mais de R$ 1 bloqueados">

É feito de um front em **React**, um app Android em **React Native**, uma API em **Express** e um banco **PostgreSQL**, tudo em **TypeScript**.

Comecei em agosto de 2023, enquanto estudava React, e parei antes de terminar a função principal. Terminei em janeiro de 2027 com o Claude Code, a partir de uma [spec escrita](specai/001-montar-squad/spec.md). O app Android veio depois, [do mesmo jeito](specai/002-app-android/spec.md). Os primeiros commits continuam no histórico.

**Neste README:** [O que dá para fazer](#o-que-dá-para-fazer) · [A regra do orçamento](#a-regra-do-orçamento) · [Como funciona](#como-funciona) · [O app Android](#o-app-android) · [Como rodar](#como-rodar) · [Como publicar](#como-publicar)

## O que dá para fazer

- **Montar um squad:** escolha 5 dos 25 jogadores. O saldo e os jogadores que ainda cabem nele mudam a cada escolha.
- **Salvar e compartilhar:** cada squad ganha uma página própria, e quem tem o link consegue ver.
- **Voltar aos seus squads:** o navegador lembra os últimos 20 que você salvou nele.

| Um squad salvo | No celular |
|---|---|
| <img src="docs/prints/squad.webp" width="560" alt="Página de um squad salvo, com cinco camisas em um campo, o total de R$ 10 e o link para compartilhar"> | <img src="docs/prints/celular-montagem.webp" width="200" alt="Montagem no celular, com o saldo fixo no alto"> |

## A regra do orçamento

A regra óbvia, "não passar de R$ 10", deixa a pessoa presa: depois de R$ 9 em dois jogadores, o R$ 1 que sobra não preenche três vagas. Por isso, a tela sempre guarda R$ 1 para cada uma das outras vagas abertas:

```
preço máximo do próximo jogador = saldo − (vagas abertas − 1)
```

Depois de um craque de R$ 5, o saldo é de R$ 5 e há 4 vagas abertas, então o próximo pode custar até R$ 2. Com essa regra, sempre dá para completar o squad, e nenhum squad válido fica de fora: são 3.177.

A tela aplica a regra para ajudar, mas quem decide é a API. Ela confere cada squad com os preços do banco e ignora qualquer preço enviado pelo navegador.

## Como funciona

```mermaid
flowchart LR
    B["Navegador<br/>React"] -->|/api| A["API<br/>Express"]
    M["Android<br/>React Native"] -->|/api| A
    A --> D[("PostgreSQL")]
    B -.- L["Códigos dos seus squads<br/>localStorage"]
    M -.- S["Códigos dos seus squads<br/>SQLite"]
```

| Rota | O que faz |
|---|---|
| `GET /api/jogadores` | Jogadores, orçamento, tamanho do squad e do nome |
| `POST /api/squads` | Confere e salva um squad, e devolve o código dele |
| `GET /api/squads/:codigo` | Um squad |
| `GET /api/squads?codigos=a,b` | Os squads com esses códigos, no máximo 20 |

- **Sem conta e sem lista pública.** Sem login, uma lista pública deixaria qualquer um publicar o que quisesse no site. Cada squad tem um código sorteado, e a API só devolve squads para quem tem o código.
- **Limite por visitante.** Cada endereço IP pode salvar até 20 squads por hora.
- **Sem fotos.** Os jogadores aparecem como camisas desenhadas. A cor e o número nas costas são o preço.

| Pasta | O que tem |
|---|---|
| [`front`](front) | Site: React, React Router e Vite |
| [`mobile`](mobile) | App Android: React Native, Expo e Expo Router |
| [`api`](api) | API: Express e Knex. O Node executa o TypeScript direto, sem etapa de build |
| [`specai`](specai) | As specs, com as regras de negócio e os critérios de aceite |

## O app Android

Ele tem as mesmas telas e regras do site e usa a mesma API. Muda o que é diferente em um celular:

- **Compartilhar** abre as opções do Android, como o WhatsApp. O link abre o squad no site, então a outra pessoa não precisa do app.
- **Voltar** também é diferente. A tela anterior continua viva por baixo da atual, então o app trata quem sai enquanto o squad está sendo salvo, e atualiza a lista de squads quando você volta para ela.
- **Fonte do sistema aumentada** diminui o número de colunas, para os nomes não serem cortados.

O app foi feito para portfólio e não está em nenhuma loja. O [`mobile/COMO-FUNCIONA.md`](mobile/COMO-FUNCIONA.md) explica como o código dele se organiza.

## Como rodar

Você só precisa do [Docker](https://docs.docker.com/get-docker/).

```bash
git clone https://github.com/Igorbrito77/Football-Squad-Maker.git
cd Football-Squad-Maker
docker compose up
```

Abra http://localhost:5173. A primeira subida instala os pacotes e cria o banco com os 25 jogadores.

Se uma porta já estiver em uso, escolha outra: `PORTA_FRONT=8080 docker compose up`. As outras são `PORTA_API` (3050) e `PORTA_DB` (5434).

### No celular

Instale o [Expo Go](https://expo.dev/go) do SDK 58 em um celular Android, conecte-o à mesma rede do computador e rode:

```bash
./scripts/celular.sh
```

O celular usa o Wi-Fi, e o computador pode estar no cabo, desde que os dois estejam no mesmo roteador. Leia o QR code com o Expo Go. Enquanto o script roda, o site de desenvolvimento fica visível na sua rede. Ctrl+C fecha o acesso. O script precisa de Linux.

### Testes

```bash
./scripts/check.sh
```

Confere formatação, lint e tipos, compila o front e o app, e roda os testes. Os da API usam um PostgreSQL de verdade, em um contêiner temporário.

## Como publicar

Em produção, uma única imagem entrega o site e a API no mesmo endereço. Para testar na sua máquina, rode `docker compose up --build site` e abra http://localhost:3051.

Para publicar de graça, com o [Render](https://render.com) para o site e o [Neon](https://neon.com) para o banco:

1. No Neon, crie um projeto na região **AWS US East (N. Virginia)** e copie o endereço de conexão **sem** o agrupador (*connection pooling*). Troque `sslmode=require` por `sslmode=verify-full`.
2. No Render, escolha **New > Blueprint** e selecione a sua cópia deste repositório. O Render lê o [`render.yaml`](render.yaml).
3. Preencha `DATABASE_URL` com o endereço do passo 1. As tabelas e os jogadores são criados na primeira subida.

A partir daí, cada envio para a `master` publica uma versão nova. No plano gratuito, o site dorme depois de 15 minutos sem visitas, e a visita seguinte leva cerca de um minuto para abrir.
