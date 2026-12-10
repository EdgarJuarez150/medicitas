// =====================================================================
// ARCHIVO: src/viewmodels/useUbicacionViewModel.ts
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: lógica de la pantalla de ubicación: botón "Cómo llegar".
// USA:
//   - src/models/Clinica.ts             → coordenadas de la clínica
//   - Linking y Platform (React Native) → abrir la app de mapas del celular
// LO USA:
//   - src/views/UbicacionView.tsx
// =====================================================================

import { useState } from 'react';
import { Linking, Platform } from 'react-native';
import { clinica } from '../models/Clinica';

export default function useUbicacionViewModel() {
  const [aviso, setAviso] = useState('');

  // Abre la ruta hasta la clínica: en iPhone con Apple Maps y en Android con Google Maps
  function comoLlegar(): void {
    const destino = clinica.latitud + ',' + clinica.longitud;
    const enlace = Platform.OS === 'ios'
      ? 'http://maps.apple.com/?daddr=' + destino
      : 'https://www.google.com/maps/dir/?api=1&destination=' + destino;

    Linking.openURL(enlace).catch(() => setAviso('No se pudo abrir la app de mapas.'));
  }

  return { clinica, aviso, comoLlegar };
}
