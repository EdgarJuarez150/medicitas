import { useState } from 'react';
import { Linking, Platform } from 'react-native';
import { clinica } from '../models/Clinica';

export default function useUbicacionViewModel() {
  const [aviso, setAviso] = useState('');

  function comoLlegar(): void {
    const destino = clinica.latitud + ',' + clinica.longitud;
    const enlace = Platform.OS === 'ios'
      ? 'http://maps.apple.com/?daddr=' + destino
      : 'https://www.google.com/maps/dir/?api=1&destination=' + destino;

    Linking.openURL(enlace).catch(() => setAviso('No se pudo abrir la app de mapas.'));
  }

  return { clinica, aviso, comoLlegar };
}
