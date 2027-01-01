import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

export function useTecladoAberto() {
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    const avisos = [
      Keyboard.addListener('keyboardDidShow', () => setAberto(true)),
      Keyboard.addListener('keyboardDidHide', () => setAberto(false)),
    ];
    return () => avisos.forEach((aviso) => aviso.remove());
  }, []);

  return aberto;
}
