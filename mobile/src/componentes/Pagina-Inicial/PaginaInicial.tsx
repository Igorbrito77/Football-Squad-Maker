import { StyleSheet, View } from 'react-native';
import BotaoInicial from '../Botao-Inicial';
import Camisa from '../Camisa';
import Gramado from '../Gramado';
import Pagina from '../Pagina';
import Texto from '../Texto';

// Um squad possível: 5 + 2 + 1 + 1 + 1 = 10.
const EXEMPLO = [1, 2, 5, 1, 1];

export const PaginaInicial = () => (
  <Pagina titulo="Monte seu time dos sonhos com R$ 10">
    <Gramado comLinhas style={estilos.campo}>
      {EXEMPLO.map((valor, i) => (
        <Camisa key={i} valor={valor} tamanho={52} />
      ))}
    </Gramado>
    <Texto style={estilos.texto}>
      São cinco vagas e 25 jogadores, de R$&nbsp;1 a R$&nbsp;5. Dá para levar um
      craque, mas aí o resto do squad sai barato. Salve o seu e mande o link
      para os amigos.
    </Texto>
    <View style={estilos.botoes}>
      <BotaoInicial para="/criar-squad">Monte seu squad</BotaoInicial>
      <BotaoInicial para="/squads" secundario>
        Squads montados
      </BotaoInicial>
    </View>
  </Pagina>
);

const estilos = StyleSheet.create({
  campo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 200,
  },
  texto: { fontSize: 18, lineHeight: 27 },
  botoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
