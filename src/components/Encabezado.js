// =====================================================================
// ARCHIVO: src/components/Encabezado.js
// TIPO: COMPONENTE REUTILIZABLE
// QUÉ HACE: la barra de arriba con la flecha para regresar y el título.
// USA:
//   - src/theme.js → colores
// LO USAN (5 pantallas):
//   - src/views/DetalleView.js, FormCitaView.js, PacientesView.js,
//     FormPacienteView.js y UbicacionView.js
// CÓMO SE USA: <Encabezado titulo="Pacientes" alRegresar={props.alRegresar} />
//   - titulo     → texto que se muestra
//   - alRegresar → función que se ejecuta al tocar la flecha (viene de App.js)
// =====================================================================

import { View, StyleSheet } from 'react-native';
import { Text, IconButton } from 'react-native-paper';
import { colores } from '../theme';

export default function Encabezado({ titulo, alRegresar }) {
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
