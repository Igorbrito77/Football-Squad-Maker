# Spec 002: App Android

Status: aprovada

Aprovada em 01/01/2027, com as sugestões das perguntas P2 e P3.

## Motivação
O jogo já funciona no navegador, inclusive no do celular. O app existe para o portfólio: mostra um segundo cliente, em React
Native, que usa a mesma API e as mesmas regras do site. Também serve para retomar o React Native depois de um tempo sem uso.

O app é instalado à mão, com um arquivo APK. Não vai para nenhuma loja.

## Ponto de partida
- O app é feito em React Native com Expo e TypeScript, na pasta `mobile/` deste repositório.
- O site, a API e o banco continuam como estão.
- As regras do jogo são as da [spec 001](../001-montar-squad/spec.md). Aqui entra só o que é próprio do app. Uma regra de lá
  aparece como "001/RN05".

## Fora do escopo
- Publicar em lojas, e gerar instalador para iPhone.
- Abrir o link de um squad direto no app. Ele abre no navegador.
- Juntar a lista de squads do site com a do app, o que exigiria login.
- Montar ou ver squads sem internet.
- Guardar uma montagem pela metade ao sair da tela.
- Tema escuro, tela deitada e versão para tablet.
- Atualização automática. Versão nova é outro APK.

## Regras de negócio

### Telas
- **RN01 -** O app tem as telas do site: início, montagem, página do squad e squads montados. Nelas valem as regras 001/RN01 a
  001/RN10, 001/RN14 e 001/RN15.
- **RN02 -** Na montagem, o placar fica fixo no alto enquanto a lista rola. **QUANDO** o teclado abre **ENTÃO** o campo do nome
  continua visível.
- **RN03 - QUANDO** o squad é salvo **ENTÃO** a página dele toma o lugar da montagem. Voltar dali leva à tela de antes da
  montagem, nunca a uma montagem já salva.
- **RN04 -** O voltar do Android, por botão ou gesto, volta uma tela. Na tela inicial, sai do app.
- **RN05 -** As telas funcionam em pé, a partir de 320 dp de largura e com a fonte do sistema aumentada. Nada fica escondido
  atrás da barra de status ou dos botões do Android.
- **RN06 -** O leitor de tela diz o nome, o preço e a situação de cada jogador. Escolhido e bloqueado não se distinguem apenas
  pela cor.
- **RN07 -** O app aparece no celular como "Squad Maker", com uma camisa do jogo no ícone.

### Compartilhar e squads montados
- **RN08 -** A página do squad tem o botão "Compartilhar", no lugar do "Copiar link" do site. Ele abre as opções do Android, como
  WhatsApp, com o link da página no site. Quem recebe não precisa do app.
- **RN09 -** "Squads montados" mostra os 20 mais recentes salvos naquele celular, do mais novo para o mais antigo, mesmo depois
  de fechar o app. **QUANDO** a pessoa salva um squad e volta para a lista **ENTÃO** ele já aparece.

### Instalação e conexão
- **RN10 -** O APK usa o site publicado, por HTTPS, e funciona em qualquer rede. O endereço vai gravado no app: se mudar, é preciso
  gerar outro APK.
- **RN11 -** O app não pede nenhuma permissão à pessoa, como câmera, contatos ou localização.
- **RN12 - QUANDO** uma versão nova é instalada por cima da anterior **ENTÃO** a lista de squads continua lá. Para isso, todo APK
  é assinado com a mesma chave, que **NUNCA** entra no repositório.
- **RN13 -** No desenvolvimento, o app abre no celular pelo Expo Go, com o computador na mesma rede Wi-Fi. `docker compose up`
  sozinho continua subindo só o que sobe hoje, com as portas fechadas para a rede. Abrir o acesso ao celular é um comando à
  parte.

### Documentação
- **RN14 -** O último passo do plano é criar `mobile/COMO-FUNCIONA.md`, em português, para quem já conhece React Native, mas está há
  um tempo sem usar. Ele explica, com links para os arquivos do projeto:
  1. o que cada pasta tem e o caminho do código desde o toque no ícone até a primeira tela;
  2. como uma tela é montada, com componentes e estilos, e o que muda em relação ao site;
  3. navegação, estado, chamadas à API e o que fica guardado no celular;
  4. o papel do Expo: Expo Go, Metro e geração do APK;
  5. os comandos do dia a dia: rodar, testar, gerar o APK e instalar;
  6. o que mudou no React Native nos últimos anos e aparece neste código.
- **RN15 -** Esse arquivo descreve só o que existe no código final e se lê em até 10 minutos. Não ensina React nem repete a
  spec.
- **RN16 -** O README, em inglês e em português, ganha uma parte sobre o app, com prints, um GIF curto e como instalar.

## Critérios de aceite
- **CA01 (RN01): mesmas regras do site.** Os cenários 001/CA01 a 001/CA04 dão o mesmo resultado no app.
- **CA02 (RN01, RN03, RN04): salvar e voltar.** Partindo do início, dois toques seguidos em salvar gravam um squad e abrem a
  página dele. Voltar leva ao início, e voltar de novo sai do app.
- **CA03 (RN01): sem conexão.** Com 5 escolhidos e um nome, salvar em modo avião mostra o aviso e mantém tudo. Com a internet de
  volta, tentar de novo salva.
- **CA04 (RN02, RN05, RN07): telas no celular.** No aparelho, com a fonte normal e com ela aumentada, nenhum texto fica cortado a
  ponto de não se entender. Com o teclado aberto, dá para ver o que se digita no nome. O ícone e o nome aparecem certos.
- **CA05 (RN06): leitor de tela.** Com o TalkBack ligado, dá para montar e salvar um squad, e um jogador bloqueado é anunciado
  como bloqueado.
- **CA06 (RN08): compartilhar.** Um link enviado pelo app abre o mesmo squad no navegador de outro aparelho.
- **CA07 (RN09): squads montados.** Com a lista vazia, montar o primeiro a partir dela e voltar já mostra o squad. Depois de
  salvar outro e fechar o app, os dois aparecem, com o mais novo primeiro.
- **CA08 (RN10, RN11): APK instalado.** Com o computador desligado e o celular na rede móvel, o app monta, salva e abre um squad,
  sem pedir permissão.
- **CA09 (RN12): atualizar.** Um APK de versão maior é instalado por cima, e a lista de squads continua igual. Uma busca no
  repositório não encontra a chave de assinatura.
- **CA10 (RN13): desenvolvimento.** Com `docker compose up`, nenhuma porta responde pelo endereço do computador na rede. Com o
  comando do app, ele abre no Expo Go e salva um squad.
- **CA11 (RN14, RN15): documento do app.** Todo arquivo citado existe, todo comando foi executado, e os seis assuntos estão lá.
  Você lê e confirma que consegue se localizar no código.
- **CA12 (RN16): README.** As duas versões têm a parte do app, e quem segue o passo a passo consegue instalar.
- **CA13: verificação.** `./scripts/check.sh` passa a conferir também o app, e fica verde.

## Dependências e riscos
- **O APK depende do site no ar.** Falta a fase 5 da spec 001, no Render e no Neon. Até lá, o app é feito e testado pelo Expo Go.
  CA06, CA08, CA09 e CA12 só podem ser conferidos depois.
- **O Android está restringindo APKs de fora das lojas.** O Google passou a exigir que o desenvolvedor registre o app. Em 2026, no
  Brasil, isso vale só para algumas lojas, e [instalar um APK à mão não mudou](https://developer.android.com/developer-verification/guides/faq).
  Em 2027, a exigência será
  [ampliada para todos os apps](https://developer.android.com/developer-verification/guides), em data que o Google não informa ali.
  Há duas saídas gratuitas:
  - instalar pelo cabo USB, com o `adb`, que fica fora da exigência;
  - criar uma [conta de distribuição limitada](https://developer.android.com/developer-verification/guides/limited-distribution),
    que não pede documento e atende até 50 aparelhos.

## Perguntas respondidas
- [x] **P1 - O celular é Android?** Sim. A versão será vista na fase 1 do plano. O React Native atual exige Android 7 ou mais
  novo.
- [x] **P2 - Onde gerar o APK?** No serviço do Expo, que gera o arquivo na nuvem e guarda a chave de assinatura.
- [x] **P3 - Deixar o APK para baixar nas Releases do GitHub?** Sim.
