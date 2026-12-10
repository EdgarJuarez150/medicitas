// =====================================================================
// ARCHIVO: src/components/EtiquetaEstado.tsx
// TIPO: COMPONENTE REUTILIZABLE
// QUÉ HACE: la etiqueta de color con el estado de una cita
//           (Pendiente, Confirmada, Atendida o No asistió).
// USA:
//   - src/models/Cita.ts → nombresEstado (el texto de cada estado)
//   - src/theme.ts       → colores
// LO USAN:
//   - src/views/InicioView.tsx       → en cada tarjeta de cita
//   - src/views/DetalleView.tsx      → en la tarjeta del detalle
//   - src/views/FormPacienteView.tsx → en el historial del paciente
// CÓMO SE USA: <EtiquetaEstado estado={cita.estado} />
// =====================================================================

import { Text, StyleSheet } from 'react-native';
import { nombresEstado, Estado } from '../models/Cita';
import { colores } from '../theme';

// Color de fondo y de letra para cada estado
const estilosEstado: Record<Estado, { backgroundColor: string; color: string }> = {
  pendiente: { backgroundColor: colores.amarillo, color: colores.amarilloTexto },
  confirmada: { backgroundColor: colores.verdeClaro, color: colores.verde },
  atendida: { backgroundColor: colores.azulClaro, color: colores.azul },
  no_asistio: { backgroundColor: colores.rojoClaro, color: colores.rojo },
};

export default function EtiquetaEstado({ estado }: { estado: Estado }) {
  // Junta la forma común (styles.etiqueta) con el color del estado
  return <Text style={[styles.etiqueta, estilosEstado[estado]]}>{nombresEstado[estado]}</Text>;
}

const styles = StyleSheet.create({
  etiqueta: {
    alignSelf: 'flex-start', fontSize: 12, fontWeight: 'bold',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, overflow: 'hidden',
  },
});
