import { Text, StyleSheet } from 'react-native';
import { nombresEstado, Estado } from '../models/Cita';
import { colores } from '../theme';

const estilosEstado: Record<Estado, { backgroundColor: string; color: string }> = {
  pendiente: { backgroundColor: colores.amarillo, color: colores.amarilloTexto },
  confirmada: { backgroundColor: colores.verdeClaro, color: colores.verde },
  atendida: { backgroundColor: colores.azulClaro, color: colores.azul },
  no_asistio: { backgroundColor: colores.rojoClaro, color: colores.rojo },
};

export default function EtiquetaEstado({ estado }: { estado: Estado }) {
  return <Text style={[styles.etiqueta, estilosEstado[estado]]}>{nombresEstado[estado]}</Text>;
}

const styles = StyleSheet.create({
  etiqueta: {
    alignSelf: 'flex-start', fontSize: 12, fontWeight: 'bold',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, overflow: 'hidden',
  },
});
