import { MD3LightTheme } from 'react-native-paper';

export const colores = {
  verde: '#0F6E5C',
  verdeClaro: '#E3F1EC',
  blanco: '#FFFFFF',
  gris: '#F2F3F5',
  grisBorde: '#E3E5E8',
  textoGris: '#6B7178',
  amarillo: '#FFF2CC',
  amarilloTexto: '#9A6200',
  azulClaro: '#E3EEFB',
  azul: '#1E5AA8',
  rojoClaro: '#FCE4E2',
  rojo: '#B3261E',
};

export const tema = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colores.verde,
    background: colores.blanco,
  },
};
