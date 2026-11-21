import { MD3LightTheme } from 'react-native-paper';

// Colores de la app
export const colores = {
  verde: '#0F6E5C',
  verdeClaro: '#E3F1EC',
  blanco: '#FFFFFF',
  gris: '#F2F3F5',
  grisBorde: '#E3E5E8',
  textoGris: '#6B7178',
  amarillo: '#FFF2CC', // fondo de "Pendiente"
  amarilloTexto: '#9A6200',
};

// Tema de React Native Paper con el color verde
export const tema = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colores.verde,
    background: colores.blanco,
  },
};
