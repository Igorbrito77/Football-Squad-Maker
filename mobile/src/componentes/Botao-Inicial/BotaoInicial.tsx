import { useRouter, type Href } from 'expo-router';
import Botao from '../Botao';

interface Props {
  para: Href;
  secundario?: boolean;
  children: string;
}

/** Botão que leva a outra tela. */
export const BotaoInicial = ({ para, secundario, children }: Props) => {
  const router = useRouter();

  return (
    // navigate, e não push: dois toques rápidos abrem a tela uma vez só.
    <Botao
      papel="link"
      secundario={secundario}
      aoTocar={() => router.navigate(para)}
    >
      {children}
    </Botao>
  );
};
