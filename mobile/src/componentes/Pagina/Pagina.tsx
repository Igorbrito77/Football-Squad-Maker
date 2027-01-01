import { useEffect, useRef, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTecladoAberto } from '../../hooks/useTecladoAberto';
import Texto from '../Texto';

interface Props {
  titulo: string;
  introducao?: ReactNode;
  /** Parte que para no alto da tela enquanto o resto rola. */
  fixo?: ReactNode;
  /** A tela termina com um campo de texto: quando o teclado abre, rola até ele. */
  campoNoFim?: boolean;
  children: ReactNode;
}

/** Base de toda tela: título, rolagem e os espaços do teclado e dos botões do Android. */
export const Pagina = ({
  titulo,
  introducao,
  fixo,
  campoNoFim = false,
  children,
}: Props) => {
  const rolagem = useRef<ScrollViewInstance>(null);
  const tecladoAberto = useTecladoAberto();
  const alturaDoCabecalho = useHeaderHeight();
  const { bottom } = useSafeAreaInsets();

  useEffect(() => {
    if (campoNoFim && tecladoAberto) rolagem.current?.scrollToEnd();
  }, [campoNoFim, tecladoAberto]);

  return (
    <KeyboardAvoidingView
      style={estilos.tela}
      behavior="padding"
      keyboardVerticalOffset={alturaDoCabecalho}
    >
      <ScrollView
        ref={rolagem}
        testID="pagina"
        // Com o teclado aberto, o primeiro toque em um botão já vale.
        keyboardShouldPersistTaps="handled"
        // O número é a posição entre os filhos diretos: 0 é o título, e 1, a parte fixa.
        // Com o teclado aberto sobra pouca tela, e a parte fixa cobriria o campo.
        stickyHeaderIndices={fixo && !tecladoAberto ? [1] : undefined}
        contentContainerStyle={{
          paddingBottom: tecladoAberto ? 16 : bottom + 32,
        }}
      >
        <View style={[estilos.bloco, !!fixo && estilos.antesDoFixo]}>
          <Texto tipo="titulo">{titulo}</Texto>
          {introducao}
        </View>
        {!!fixo && <View style={estilos.fixo}>{fixo}</View>}
        <View style={estilos.bloco}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  bloco: { gap: 24, paddingHorizontal: 16, paddingTop: 24 },
  antesDoFixo: { paddingBottom: 16 },
  fixo: { paddingHorizontal: 16 },
});
