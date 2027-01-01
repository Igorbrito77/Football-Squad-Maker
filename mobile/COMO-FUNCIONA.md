# Como o app funciona

Para quem já conhece React Native, mas está há um tempo sem usar. As comparações são com o
[app de ONGs](https://github.com/Igorbrito77/Full-Stack-Ongs-Application/tree/master/mobile), de março de 2020, feito com Expo 36 e
React Navigation 5.

**Neste arquivo:** [Do ícone à primeira tela](#do-ícone-à-primeira-tela) · [Uma tela por dentro](#uma-tela-por-dentro) ·
[Navegação](#navegação) · [Estado, API e o que fica no celular](#estado-api-e-o-que-fica-no-celular) ·
[O papel do Expo](#o-papel-do-expo) · [Comandos](#comandos) · [O que mudou desde 2020](#o-que-mudou-desde-2020)

## Do ícone à primeira tela

1. O Android abre o app e mostra a abertura, com a camisa. Ela, o ícone e o nome vêm do [app.json](app.json).
2. O `main` do [package.json](package.json) chama o Expo Router. Ele monta as rotas a partir dos arquivos de `src/app`. Não há
   `App.js` nem `routes.js`.
3. [src/app/_layout.tsx](src/app/_layout.tsx) roda antes de qualquer tela: carrega as fontes, esconde a abertura e define a pilha de
   navegação, com o cabeçalho.
4. [src/app/index.tsx](src/app/index.tsx) é a rota `/` e aponta para [Pagina-Inicial](src/componentes/Pagina-Inicial/PaginaInicial.tsx).

| Pasta | O que tem |
|---|---|
| `src/app` | Rotas. Cada arquivo só aponta para um componente |
| `src/componentes` | As telas (`Pagina-*`) e as peças delas, com os mesmos nomes do [site](../front/src/componentes) |
| `src/hooks` | Busca na API, colunas da grade e teclado |
| `src/services` | Chamadas à API e a lista de squads salvos |
| `src/regras.ts` | A regra do orçamento, igual à do site |
| `src/tema.ts` | Cores e fontes |
| `test` | Testes das telas, com uma API de mentira em [apoio.ts](test/apoio.ts) |

## Uma tela por dentro

Toda tela começa por [Pagina](src/componentes/Pagina/Pagina.tsx), que cuida do título, da rolagem, do teclado e do espaço dos botões
do Android. O resto são peças pequenas, com os estilos no fim do mesmo arquivo.

O que muda em relação ao site:

| No site | No app | Detalhe |
|---|---|---|
| `div`, `p`, `h1` | `View` e [Texto](src/componentes/Texto/Texto.tsx) | Todo texto fica dentro de `<Text>`, e ele não herda cor nem fonte da `View` |
| `button`, `a` | `Pressable` | O estilo pode ser uma função, que recebe `pressed` |
| CSS | `StyleSheet` | Tudo já é flexbox, em coluna por padrão. Não há cascata nem media query |
| A página rola sozinha | `ScrollView` | Sem ela, o que passa da tela some |
| `position: sticky` | `stickyHeaderIndices` | Recebe a posição do filho que fica fixo. É o que prende o placar |
| `grid` | Largura calculada | [useColunas](src/hooks/useColunas.ts) divide a tela e leva em conta a fonte do sistema |
| Degradê e SVG | `react-native-svg` | [Gramado](src/componentes/Gramado/Gramado.tsx) e [Camisa](src/componentes/Camisa/Camisa.tsx) são desenhos |

Na montagem, são só 25 jogadores, por isso `ScrollView`. `FlatList`, como no app de ONGs, compensa em listas longas.

**Teclado.** O app ocupa a tela inteira, e o Android não o encolhe quando o teclado abre. A `Pagina` usa `KeyboardAvoidingView` para
abrir espaço, solta o placar e rola até o campo do nome.

## Navegação

O nome do arquivo é o endereço da tela:

| Arquivo em `src/app` | Endereço | Tela |
|---|---|---|
| `index.tsx` | `/` | Início |
| `criar-squad.tsx` | `/criar-squad` | Montagem |
| `squads/index.tsx` | `/squads` | Squads montados |
| `squads/[codigo].tsx` | `/squads/abc` | Um squad. O `abc` chega por `useLocalSearchParams` |

Três formas de trocar de tela aparecem no código:

- `router.navigate` empilha a tela nova. Dois toques rápidos abrem uma só.
- `router.replace` troca a tela atual. É usado depois de salvar, para o voltar não cair em uma montagem já salva.
- O voltar do Android desempilha. Não há código para isso.

**A diferença que mais engana:** no site, sair de uma página a destrói. No app, a tela de baixo **continua viva**, com o estado e os
efeitos dela. Isso explica dois trechos:

- [Pagina-Squads](src/componentes/Pagina-Squads/PaginaSquads.tsx) relê a lista com `useFocusEffect`, que roda sempre que a tela volta
  a aparecer. Um `useEffect` comum não rodaria de novo.
- [Pagina-Montagem](src/componentes/Pagina-Montagem/PaginaMontagem.tsx) só abre o squad salvo se `navegacao.isFocused()`. Quem voltou
  ao início durante o salvamento fica no início.

## Estado, API e o que fica no celular

- **Estado:** só `useState`, dentro de cada tela. Não há contexto nem biblioteca, porque nenhuma tela divide estado com outra.
- **Buscar:** [useBusca](src/hooks/useBusca.ts) chama a API ao abrir a tela e devolve `dados`, `erro` e `tentarDeNovo`. Se a tela
  fecha, o pedido é cancelado.
- **API:** [api.ts](src/services/api.ts) usa `fetch`, com prazo de 75 segundos, porque o servidor gratuito demora a acordar.
- **Endereço:** [site.ts](src/site.ts) lê `EXPO_PUBLIC_SITE_URL`. Dele saem a API e o link compartilhado. O valor é gravado no app
  na hora de empacotar, então qualquer pessoa consegue lê-lo: nunca ponha senha em variável `EXPO_PUBLIC_`.
- **No celular:** [meusSquads.ts](src/services/meusSquads.ts) guarda só os códigos dos últimos 20 squads. Ele usa `localStorage`, como
  o site. No app, quem fornece o `localStorage` é o `expo-sqlite`, na primeira linha do `_layout.tsx`. Desinstalar o app pode
  apagar essa lista, mas os squads continuam no servidor.

`regras.ts`, `useBusca.ts`, `api.ts` e `meusSquads.ts` são cópias dos arquivos do site. Mudou um, mude o outro.

## O papel do Expo

O React Native sozinho exige Android Studio e um projeto nativo. O Expo cuida dessa parte:

- **Metro** junta o código em um pacote e o envia ao celular. Ao salvar um arquivo, a tela atualiza.
- **Expo Go** é um app pronto, da loja, que abre o seu pacote durante o desenvolvimento. Ele só tem as bibliotecas nativas que o Expo
  incluiu. Uma de fora exigiria um app de desenvolvimento próprio.
- **`app.json`** descreve o que seria configurado no projeto nativo: nome, ícone, permissões e versão. A pasta `android/` é gerada a
  partir dele e não vai para o Git.
- **EAS Build** gera o APK na nuvem, com o perfil `apk` do [eas.json](eas.json), e guarda a chave de assinatura. O APK não precisa do
  Metro nem do Expo Go.

## Comandos

Node roda só em contêiner. Use os comandos na raiz do repositório:

| Para | Comando |
|---|---|
| Abrir no celular, pelo Expo Go | `./scripts/celular.sh` |
| Conferir tudo do app | `./scripts/check.sh mobile` |
| Rodar só um arquivo de teste | `docker compose run --rm -T --no-deps mobile npx jest montagem` |
| Arrumar a formatação | `docker compose run --rm -T --no-deps mobile npm run format` |
| Instalar uma biblioteca | `docker compose run --rm -T --no-deps mobile npx expo install <nome>` |
| Gerar o APK | `./scripts/apk.sh` |

Use `expo install`, e não `npm install`: ele escolhe a versão que funciona com este Expo.

**Versão nova:** aumente `version` e `versionCode` no `app.json` e gere o APK. Para instalar, abra o arquivo no celular, por cima do
app atual. A lista de squads continua lá, porque a chave de assinatura e o identificador são os mesmos. Nunca mude o
`android.package`: para o Android, seria outro app.

**Se algo não abrir:**

- O Expo Go diz que o projeto é incompatível: instale o do SDK 58 por [expo.dev/go](https://expo.dev/go).
- O QR code não conecta: abra no navegador do celular o endereço que o script mostra. Se o site não aparecer, o celular não está na
  mesma rede do computador, que pode usar cabo. Se o computador tiver mais de uma rede, informe o IP:
  `IP_NA_REDE=192.168.0.10 ./scripts/celular.sh`.

## O que mudou desde 2020

| No app de ONGs | Aqui | Por quê |
|---|---|---|
| `routes.js` com `createStackNavigator` | Pasta `src/app`, com Expo Router | Cada tela tem um endereço, como no site |
| `navigate('Detail', { incident })` | `navigate('/squads/abc')` | A tela recebe só o código e busca o resto |
| Pilha desenhada em JavaScript | Pilha nativa | A animação e o cabeçalho são os do Android |
| `TouchableOpacity` | `Pressable` | Permite mudar qualquer estilo durante o toque |
| `Constants.statusBarHeight` | `useSafeAreaInsets` | O app agora ocupa a tela toda, atrás das barras do sistema |
| Margem em cada item | `gap` | Passou a existir, igual ao do CSS |
| `accessibilityRole` | `role` e `aria-*` | Os mesmos nomes do HTML também funcionam |
| `axios` | `fetch` | Basta para quatro rotas, e dá para cancelar o pedido |
| `import 'intl'` | Nada | O motor atual, o Hermes, já traz o `Intl` |
| `localhost` ou IP escrito em `api.js` | `EXPO_PUBLIC_SITE_URL` | O endereço muda sem mexer no código |
| `expo-cli` instalado no projeto | `npx expo` | O comando vem com o próprio pacote `expo` |
| JavaScript | TypeScript | É o padrão dos projetos novos |

Por baixo, a ligação entre o JavaScript e o Android também foi refeita. A "ponte", que trocava mensagens em texto, deu lugar à Nova
Arquitetura, com chamadas diretas. Este código não lida com ela, mas bibliotecas antigas e abandonadas podem não funcionar mais.
