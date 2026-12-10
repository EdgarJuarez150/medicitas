// =====================================================================
// ARCHIVO: src/components/Encabezado.tsx
// TIPO: COMPONENTE REUTILIZABLE
// QUÉ HACE: la barra de arriba con la flecha para regresar y el título.
// USA:
//   - src/theme.ts → colores
// LO USAN (5 pantallas):
//   - src/views/DetalleView.tsx, FormCitaView.tsx, PacientesView.tsx,
//     FormPacienteView.tsx y UbicacionView.tsx
// CÓMO SE USA: <Encabezado titulo="Pacientes" alRegresar={props.alRegresar} />
//   - titulo     → texto que se muestra
//   - alRegresar → función que se ejecuta al tocar la flecha (viene de App.tsx)
// =====================================================================

import { View, StyleSheet } from 'react-native';
import { Text, IconButton } from 'react-native-paper';
import { colores } from '../theme';

// Props: lo que recibe el componente desde la pantalla que lo usa
interface Props {
  titulo: string;
  alRegresar: () => void;
}

export default function Encabezado({ titulo, alRegresar }: Props) {
  return (
    <View style={styles.encabezado}>
      <IconButton icon="chevron-left" onPress={alRegresar} />
      <Text style={styles.titulo}>{titulo}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  encabezado: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  titulo: { fontSize: 22, fontWeight: 'bold', color: colores.verde },
});
