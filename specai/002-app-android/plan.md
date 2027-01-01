# Plano 002: App Android

Status: aprovado. Código das fases 1 a 3 pronto em 01/01/2027. Faltam os itens marcados com **Você** e o que depende deles.
Spec: `specai/002-app-android/spec.md`

## Impacto
- **Banco, API e site:** nenhuma mudança no código.
- **App:** pasta nova, `mobile/`, com o próprio `package.json`.
- **Docker:** serviço novo, `mobile`, que só sobe quando é chamado. A porta do `front` passa a aceitar outro endereço, e o padrão
  continua `127.0.0.1`.
- **Scripts:** `scripts/celular.sh`, novo, abre o app no celular. `scripts/check.sh` ganha o alvo `mobile`.
- **Publicação:** `render.yaml` passa a ignorar `mobile/`, para mudança no app não publicar o site de novo.
- **Volume e limites:** nada cresce. O celular guarda no máximo 20 códigos, como o navegador.

### O que vem do site

| No site (`front/src`) | No app (`mobile/src`) |
|---|---|
| `regras.ts`, `hooks/useBusca.ts` | Cópia igual |
| `services/meusSquads.ts` | Cópia igual, com um `localStorage` fornecido pelo Expo (D3) |
| `services/api.ts` | Cópia. Muda só o endereço (D4) |
| `routes.tsx` | Pasta `app/`, com um arquivo por tela (D2) |
| `componentes/*` | Mesmos nomes e mesma divisão, com componentes nativos no lugar das tags |
| `*.css` | `StyleSheet` dentro de cada componente. Cores e fontes ficam em `tema.ts` |
| `App.test.tsx` | Mesmos cenários, com Jest (D9) |

## Decisões técnicas
- **D1 - Expo SDK 58, com React Native 0.88 e React 19.3.** É a versão estável atual. Node roda só em contêiner, como no resto do
  projeto.
- **D2 - As telas usam o Expo Router, e o arquivo de rota só aponta para o componente.** A tela continua em
  `componentes/Pagina-Montagem`, por exemplo. Quem conhece o site se acha no app, e vice-versa.
- **D3 - A lógica é copiada, sem pacote compartilhado.** São cerca de 130 linhas. Compartilhar exigiria um monorepo e a mesma
  versão do React nos dois lados, e o Expo fixa a dele. O preço: mudar a regra da tela pede mudança nos dois. A API continua
  dando a palavra final. O `expo-sqlite` oferece um `localStorage` igual ao do navegador, então `meusSquads.ts` não muda.
- **D4 - O app conhece um endereço só, `EXPO_PUBLIC_SITE_URL`.** Dele saem a API (`/api`) e o link compartilhado (`/squads/...`),
  porque o site já entrega os dois juntos. No desenvolvimento, aponta para o Vite, que repassa `/api`. Assim, a porta da API
  não precisa ser aberta para a rede.
- **D5 - Depois de salvar, a página do squad substitui a montagem, mas só se ela ainda estiver na tela.** No app, a tela anterior
  continua viva por baixo da atual. Sem essa conferência, quem desistisse de esperar e voltasse ao início seria levado ao squad
  de repente. Nesse caso, o squad só entra na lista.
- **D6 - "Squads montados" relê os códigos sempre que volta a aparecer.** Pelo mesmo motivo: a tela não é recriada ao voltar. Só
  busca na API se a lista mudou.
- **D7 - Montagem em `ScrollView`, com o placar preso por `stickyHeaderIndices`.** São 25 jogadores, e `FlatList` só
  complicaria. Com o teclado aberto, o placar se solta: em tela pequena, ele cobriria o campo do nome. Para o teclado, `KeyboardAvoidingView`, que já vem no React Native. A biblioteca mais completa,
  `react-native-keyboard-controller`, não funciona no Expo Go.
- **D8 - Gramado e camisas em `react-native-svg`.** O React Native não tem o degradê repetido do CSS. A camisa usa o mesmo desenho
  do site, também no ícone e na abertura.
- **D9 - Testes com Jest e Testing Library, e não Vitest.** É o que o Expo suporta. A API de mentira é a mesma do site.
- **D10 - APK pelo serviço do Expo, com um perfil `apk` no `eas.json`.** A versão fica no `app.json`. A chave de assinatura fica no
  Expo. Quem gera é o `scripts/apk.sh`, rodado por você, porque a primeira vez precisa de respostas no terminal.
- **D11 - O app se identifica como `io.github.igorbrito77.squadmaker`.** Esse nome não aparece na tela, mas é definitivo: se mudar,
  o Android trata como outro app, e a lista de squads não passa para ele.
- **D12 - Só a permissão de internet.** O modelo do Expo traz outras quatro: vibrar, sobrepor telas, ler e gravar arquivos. Todas
  são bloqueadas no `app.json`.
- **D13 - O documento final compara com o seu último app, o de ONGs, de março de 2020.** Ele usa Expo 36, React Navigation 5 com um
  `routes.js` e um `styles.js` por tela. Partir do que você já fez é mais útil do que uma lista geral de novidades.

## Riscos
- **O Expo Go acompanha só a versão mais nova do Expo, e a 59 já está em teste.** Se ela sair no meio do trabalho, o Expo Go da
  loja pode deixar de abrir o app. Saída: instalar o da versão 58 por [expo.dev/go](https://expo.dev/go).
- **Com `celular.sh` rodando, o site e o Metro ficam visíveis na rede local, sem senha.** O script avisa e fecha as portas ao sair.
  Use em uma rede de confiança.
- **A fase 4 depende de contas que só você pode criar.** Se elas demorarem, as fases 1 a 3 já deixam o app funcionando pelo Expo
  Go, e os prints do README podem ser adiantados.
- **Instalar APK à mão pode ficar mais difícil em 2027.** As saídas estão na spec. O README não vai prometer que a instalação
  funciona em todo aparelho.

## Fases
Branch `feature/002-app-android`, a partir da `master`. Commit por fase, quando você pedir. O push é seu.

### Fase 1: Base e tela inicial
> Atende: RN05, RN07, RN13

- [x] `mobile/`: `package.json`, `app.json`, `tsconfig.json`, Prettier e oxlint com as regras do site.
- [x] `docker-compose.yml`: serviço `mobile`, com perfil próprio, e endereço da porta do `front` configurável.
- [x] `scripts/celular.sh`: descobre o IP do computador, abre as portas só nele, mostra o QR code e fecha tudo ao sair.
- [x] `.gitignore`: `.expo/`, as pastas nativas geradas, APKs e chaves de assinatura.
- [x] `tema.ts`, fontes, `Camisa`, `Gramado`, `Botao-Inicial`, `Pagina` e `Pagina-Inicial`. Ícone e abertura com a camisa.
- [x] `scripts/check.sh mobile`: formatação, lint, tipos, testes e o empacotamento para Android.
- [x] Testes: a tela inicial leva à montagem.
- [x] Conferir as portas: com `docker compose up`, nenhuma responde pelo IP da rede. (CA10)
- [x] `./scripts/check.sh` verde
- [x] **Você:** instalar o Expo Go e abrir a tela inicial no celular. Falta anotar a versão do Android.

### Fase 2: Montagem
> Atende: RN01 a RN06

- [x] Copiar `regras.ts`, `useBusca.ts`, `api.ts` e `meusSquads.ts`. Sem `EXPO_PUBLIC_SITE_URL`, o app para com uma mensagem clara.
- [x] `Carregando`, `Aviso-Erro`, `Cartao-Jogador`, `Placar` e `Pagina-Montagem`.
- [x] Salvar, com a conferência da D5. A página do squad fica provisória até a fase 3, só com o código.
- [x] Leitor de tela: nome, preço e situação em cada cartão. O saldo é anunciado quando muda.
- [x] Testes: os do site para regra e montagem, mais dois: voltar durante o salvamento não troca de tela, e voltar depois de salvar
  não mostra a montagem.
- [x] `./scripts/check.sh` verde
- [x] **Você:** montar e salvar no celular, com fonte normal e aumentada, teclado aberto, modo avião e TalkBack. (CA01,
  CA03, CA04, CA05)

### Fase 3: Squad e squads montados
> Atende: RN01, RN03, RN04, RN08, RN09

- [x] `Pagina-Squad`, com "Compartilhar" no lugar de "Copiar link", e a tela de squad não encontrado.
- [x] `Pagina-Squads`, com a releitura da D6 e o texto "neste celular".
- [x] Testes: os do site para as duas telas. O compartilhamento recebe o link certo, e o squad novo aparece ao voltar para a lista.
- [x] `./scripts/check.sh` verde
- [x] **Você:** salvar e voltar, compartilhar um squad, e fechar e reabrir o app. (CA02, CA07)

### Fase 4: Site no ar e APK
> Atende: RN07, RN10, RN11, RN12

- [ ] **Você:** criar os serviços no Neon e no Render, pelo passo a passo do README. É a fase 5 da spec 001.
- [x] Incluir `mobile/` nos caminhos ignorados do `render.yaml`.
- [ ] Conferir o site publicado (001/CA13) e o endereço dele no `eas.json`.
- [x] `eas.json` com o endereço esperado do site, e `scripts/apk.sh`, que não gera nada se o site não responder.
- [ ] **Você:** criar a conta no Expo e rodar `./scripts/apk.sh`, que gera o APK 1.0.0 e pede o seu login.
- [ ] Conferir no APK: só a permissão de internet, e nenhum endereço da rede local.
- [ ] **Você:** instalar e testar com o computador desligado e na rede móvel. (CA04, CA06, CA08)
- [ ] Gerar o 1.0.1 e instalar por cima. A lista de squads continua lá. (CA09)
- [ ] `./scripts/check.sh` verde
- [ ] **Você:** fazer o push e criar a Release `app-v1.0.1` com o APK. Eu deixo o texto pronto.

### Fase 5: README e documento do app
> Atende: RN14, RN15, RN16

- [ ] **Você:** gravar a tela do celular montando um squad, sem notificações à mostra.
- [ ] GIF e prints em `docs/prints/`, a partir da gravação.
- [x] `README.md` e `README.pt-BR.md`: o app na apresentação, no diagrama e na tabela de pastas, e como rodar pelo Expo Go.
- [ ] Nos dois, como instalar o APK. Só entra depois de a Release existir. (CA12)
- [ ] `./scripts/check.sh` verde
- [x] `mobile/COMO-FUNCIONA.md`, com os seis assuntos da RN14. Links conferidos.
- [ ] Conferir nele os passos do APK, os únicos ainda não executados, e repetir a leitura contra o código final.
- [ ] **Você:** ler e dizer se consegue se localizar no código. (CA11)

## Verificação
- [ ] Os 13 critérios da spec conferidos um a um, com o resultado anotado aqui.
- [ ] `/code-review` na branch antes do merge.
- [ ] Status da spec e deste plano atualizados.

Ressalvas aceitas:
-
