import 'expo-sqlite/localStorage/install'; // dá ao app um localStorage igual ao do navegador
import { useEffect } from 'react';
import { BarlowCondensed_600SemiBold } from '@expo-google-fonts/barlow-condensed/600SemiBold';
import { BarlowCondensed_800ExtraBold } from '@expo-google-fonts/barlow-condensed/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { cores, fontes } from '../tema';

void SplashScreen.preventAutoHideAsync();

/** Envolve todas as telas: carrega as fontes e define a pilha de navegação e o cabeçalho. */
export default function Layout() {
  const [carregadas, erro] = useFonts({
    BarlowCondensed_600SemiBold,
    BarlowCondensed_800ExtraBold,
  });
  const pronto = carregadas || !!erro; // sem as fontes, o app abre com a do sistema

  useEffect(() => {
    if (pronto) void SplashScreen.hideAsync();
  }, [pronto]);

  if (!pronto) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          title: 'SQUAD MAKER',
          headerStyle: { backgroundColor: cores.noite },
          headerTintColor: cores.amarelo,
          headerTitleStyle: { fontFamily: fontes.titulo, fontSize: 24 },
          contentStyle: { backgroundColor: cores.fundo },
        }}
      />
    </>
  );
}
