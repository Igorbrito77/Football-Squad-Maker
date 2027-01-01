import { StyleSheet, View } from 'react-native';
import { mensagemDe } from '../../services/api';
import { cores } from '../../tema';
import Botao from '../Botao';
import Texto from '../Texto';

interface Props {
  erro: unknown;
  aoTentarDeNovo?: () => void;
}

export const AvisoErro = ({ erro, aoTentarDeNovo }: Props) => (
  <View style={estilos.aviso}>
    <Texto role="alert" aria-live="assertive" style={estilos.texto}>
      {mensagemDe(erro)}
    </Texto>
    {aoTentarDeNovo && <Botao aoTocar={aoTentarDeNovo}>Tentar de novo</Botao>}
  </View>
);

const estilos = StyleSheet.create({
  aviso: {
    gap: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: cores.erro,
    borderRadius: 10,
    backgroundColor: cores.papel,
  },
  texto: { color: cores.erro, fontWeight: '600' },
});
