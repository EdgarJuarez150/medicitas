// =====================================================================
// ARCHIVO: src/theme.ts
// QUÉ HACE: guarda los colores de la app y el tema de React Native Paper.
// LO USAN:
//   - App.tsx → usa "tema" para pintar toda la app de verde
//   - todas las vistas de src/views/ y componentes de src/components/ → usan "colores"
// =====================================================================

import { MD3LightTheme } from 'react-native-paper';

// Colores de la app (si cambias uno aquí, cambia en todas las pantallas)
export const colores = {
  verde: '#0F6E5C',        // color principal (títulos, botones)
  verdeClaro: '#E3F1EC',   // fondo de "Confirmada" y de avisos
  blanco: '#FFFFFF',
  gris: '#F2F3F5',         // fondo de campos y tarjetas
  grisBorde: '#E3E5E8',
  textoGris: '#6B7178',
  amarillo: '#FFF2CC',     // fondo de "Pendiente"
  amarilloTexto: '#9A6200',
  azulClaro: '#E3EEFB',    // fondo de "Atendida"
  azul: '#1E5AA8',
  rojoClaro: '#FCE4E2',    // fondo de "No asistió"
  rojo: '#B3261E',         // botones de cancelar / eliminar y errores
};

// Tema de React Native Paper: toma el tema claro y le cambia el color principal a verde
export const tema = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colores.verde,
    background: colores.blanco,
  },
};
