import React from 'react';
import { Chip } from 'react-native-paper';
import { colores } from '../theme';

interface Props {
  seleccionada: boolean;
  onPress: () => void;
  children: React.ReactNode;
  compact?: boolean;
}

export default function Opcion({ seleccionada, onPress, children, compact }: Props) {
  return (
    <Chip
      selected={seleccionada}
      showSelectedCheck
      selectedColor={seleccionada ? colores.blanco : colores.verde}
      onPress={onPress}
      compact={compact}
      style={{
        backgroundColor: seleccionada ? colores.verde : colores.gris,
        borderWidth: 1,
        borderColor: seleccionada ? colores.verde : colores.grisBorde,
      }}
    >
      {children}
    </Chip>
  );
}
