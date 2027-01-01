# ⚽ Football Squad Maker

**English** · [Português](README.pt-BR.md)

A game where you build a five-player football squad with a budget of R$ 10. Stars cost up to R$ 5, so picking one means filling the rest of the team with cheaper players. You save your squad and share it with a link, without creating an account.

<img src="docs/prints/montagem.webp" width="800" alt="Squad building screen: two players chosen, R$ 3 left, and the players who cost more than R$ 1 blocked">

It is made of a **React** front end, a **React Native** app for Android, an **Express** API and a **PostgreSQL** database, all in **TypeScript**. The screens are in Portuguese.

I started it in August 2023, while studying React, and stopped before the main feature was done. I finished it in January 2027 with Claude Code, working from a [written spec](specai/001-montar-squad/spec.md) (in Portuguese). The Android app came next, [the same way](specai/002-app-android/spec.md). The first commits are still in the history.

**In this README:** [What you can do](#what-you-can-do) · [The budget rule](#the-budget-rule) · [How it works](#how-it-works) · [The Android app](#the-android-app) · [Running the project](#running-the-project) · [Publishing](#publishing)

## What you can do

- **Build a squad:** choose 5 of the 25 players. The balance and the players you can still afford change with every choice.
- **Save and share:** each squad gets its own page, and anyone with the link can see it.
- **Go back to your squads:** the browser remembers the last 20 you saved on it.

| A saved squad | On a phone |
|---|---|
| <img src="docs/prints/squad.webp" width="560" alt="Page of a saved squad, with five shirts on a pitch, the total of R$ 10 and the link to share"> | <img src="docs/prints/celular-montagem.webp" width="200" alt="Squad building on a phone, with the balance fixed at the top"> |

## The budget rule

The obvious rule, "you can't spend more than R$ 10", lets people get stuck: after R$ 9 on two players, the last R$ 1 can't fill three spots. So the screen always keeps R$ 1 for each of the other open spots:

```
most you can pay for the next player = balance − (open spots − 1)
```

After a R$ 5 star, the balance is R$ 5 and there are 4 open spots, so the next player can cost up to R$ 2. With this rule, it is always possible to complete the squad, and no valid squad is left out: there are 3,177 of them.

The screen applies the rule to help, but the API has the final say. It checks every squad against the prices in the database and ignores any price sent by the browser.

## How it works

```mermaid
flowchart LR
    B["Browser<br/>React"] -->|/api| A["API<br/>Express"]
    M["Android<br/>React Native"] -->|/api| A
    A --> D[("PostgreSQL")]
    B -.- L["Codes of your squads<br/>localStorage"]
    M -.- S["Codes of your squads<br/>SQLite"]
```

| Route | What it does |
|---|---|
| `GET /api/jogadores` | Players, budget, squad size and name length |
| `POST /api/squads` | Checks and saves a squad, and returns its code |
| `GET /api/squads/:codigo` | One squad |
| `GET /api/squads?codigos=a,b` | The squads with these codes, 20 at most |

- **No account, no public list.** With no login, a public list would let anyone publish anything on the site. Each squad has a random code, and the API only returns squads to those who have the code.
- **Limit per visitor.** Each IP address can save up to 20 squads an hour.
- **No photos.** Players are shown as drawn shirts. The color and the number on the back are the price.

| Folder | What it has |
|---|---|
| [`front`](front) | Website: React, React Router and Vite |
| [`mobile`](mobile) | Android app: React Native, Expo and Expo Router |
| [`api`](api) | API: Express and Knex. Node runs the TypeScript directly, with no build step |
| [`specai`](specai) | The specs, with the business rules and acceptance criteria |

## The Android app

It has the same screens and rules as the website, and uses the same API. What changes is what a phone does differently:

- **Sharing** opens the Android options, such as WhatsApp. The link opens the squad on the website, so the other person doesn't need the app.
- **Going back** is different too. The previous screen stays alive under the current one, so the app handles someone who leaves while a squad is being saved, and updates the squad list when you return to it.
- **Larger system fonts** reduce the number of columns, so names are not cut off.

The app is made for portfolio purposes and is not on any store. [`mobile/COMO-FUNCIONA.md`](mobile/COMO-FUNCIONA.md) (in Portuguese) explains how its code is organized.

## Running the project

You only need [Docker](https://docs.docker.com/get-docker/).

```bash
git clone https://github.com/Igorbrito77/Football-Squad-Maker.git
cd Football-Squad-Maker
docker compose up
```

Open http://localhost:5173. The first start installs the packages and creates the database with the 25 players.

If a port is already in use, choose another one: `PORTA_FRONT=8080 docker compose up`. The others are `PORTA_API` (3050) and `PORTA_DB` (5434).

### On your phone

Install [Expo Go](https://expo.dev/go) for SDK 58 on an Android phone, connect it to the same network as your computer, and run:

```bash
./scripts/celular.sh
```

The phone uses Wi-Fi, and the computer can be on a cable, as long as both are on the same router. Scan the QR code with Expo Go. While the script runs, the development website is visible on your network. Ctrl+C closes it. The script needs Linux.

### Tests

```bash
./scripts/check.sh
```

It checks formatting, lint and types, builds the front end and the app, and runs the tests. The API tests use a real PostgreSQL, in a temporary container.

## Publishing

In production, a single image serves the website and the API at the same address. To try it on your machine, run `docker compose up --build site` and open http://localhost:3051.

To publish it for free, with [Render](https://render.com) for the site and [Neon](https://neon.com) for the database:

1. On Neon, create a project in the **AWS US East (N. Virginia)** region and copy the connection string **without** connection pooling. Replace `sslmode=require` with `sslmode=verify-full`.
2. On Render, choose **New > Blueprint** and select your copy of this repository. Render reads [`render.yaml`](render.yaml).
3. Fill in `DATABASE_URL` with the string from step 1. The tables and players are created on the first start.

From then on, every push to `master` publishes a new version. On the free plan, the site sleeps after 15 minutes without visits, and the next visit takes about a minute to open.
