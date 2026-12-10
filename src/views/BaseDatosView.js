// =====================================================================
// ARCHIVO: src/views/BaseDatosView.js
// CAPA: VISTA (lo que se ve)
// QUÉ HACE: pantalla "Base de datos" (solo recepción). Permite escribir un
//           comando SQL (SELECT, UPDATE, DELETE, INSERT), ejecutarlo y ver
//           el resultado en forma de tabla.
// USA:
//   - src/viewmodels/useBaseDatosViewModel.js → ejecutar el comando
//       (que a su vez llama a ejecutarSQL() de src/models/database.js)
//   - src/theme.js → colores
// RECIBE DE App.js (props):
//   - citasVM    → src/viewmodels/useCitasViewModel.js (para recargar después de un cambio)
//   - alRegresar → App.js regresa a src/views/InicioView.js
// =====================================================================

import { View, ScrollView, Pressable, StyleSheet, Platform } from 'react-native';
import { Text, TextInput, Button, IconButton } from 'react-native-paper';
import useBaseDatosViewModel, { ejemplos } from '../viewmodels/useBaseDatosViewModel';
import { colores } from '../theme';

export default function BaseDatosView(props) {
  const vm = useBaseDatosViewModel(props.citasVM);

  // Nombres de las columnas, sacados de la primera fila del resultado
  const columnas = vm.filas.length > 0 ? Object.keys(vm.filas[0]) : [];

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <View style={styles.encabezado}>
        <IconButton icon="chevron-left" onPress={props.alRegresar} />
        <Text style={styles.titulo}>Base de datos</Text>
      </View>
      <Text style={styles.ayuda}>Tablas: pacientes y citas. Escribe un comando SQL y presiona Ejecutar.</Text>

      {/* Atajos: al tocar uno se copia el comando al campo de texto */}
      <View style={styles.ejemplos}>
        {ejemplos.map((e) => (
          <Pressable key={e} style={styles.ejemplo} onPress={() => vm.setComando(e)}>
            <Text style={styles.ejemploTexto}>{e}</Text>
          </Pressable>
        ))}
      </View>

      <TextInput
        mode="outlined"
        label="Comando SQL"
        value={vm.comando}
        onChangeText={vm.setComando}
        multiline
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
      />

      {/* → ejecutar() de useBaseDatosViewModel.js → ejecutarSQL() de src/models/database.js */}
      <Button mode="contained" icon="play" onPress={vm.ejecutar} style={{ marginTop: 12 }}>Ejecutar</Button>

      {vm.mensaje !== '' && <Text style={styles.mensaje}>{vm.mensaje}</Text>}
      {vm.error !== '' && <Text style={styles.error}>Error: {vm.error}</Text>}

      {/* Resultado del SELECT como tabla. Se desliza a los lados si tiene muchas columnas. */}
      {columnas.length > 0 && (
        <ScrollView horizontal style={styles.tabla}>
          <View>
            <View style={[styles.fila, styles.filaTitulo]}>
              {columnas.map((col) => (
                <Text key={col} style={[styles.celda, styles.celdaTitulo]}>{col}</Text>
              ))}
            </View>
            {vm.filas.map((fila, i) => (
              <View key={i} style={styles.fila}>
                {columnas.map((col) => (
                  <Text key={col} style={styles.celda}>{String(fila[col])}</Text>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { backgroundColor: colores.blanco },
  contenedor: { padding: 24, paddingTop: 50, paddingBottom: 40 },
  encabezado: { flexDirection: 'row', alignItems: 'center' },
  titulo: { fontSize: 22, fontWeight: 'bold', color: colores.verde },
  ayuda: { color: colores.textoGris, marginLeft: 12, marginBottom: 12 },
  ejemplos: { gap: 6, marginBottom: 12 },
  ejemplo: { backgroundColor: colores.verdeClaro, borderRadius: 8, padding: 8 },
  ejemploTexto: { color: colores.verde, fontSize: 12, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }, // letra de código
  input: { backgroundColor: colores.gris },
  mensaje: { color: colores.verde, fontWeight: 'bold', marginTop: 12 },
  error: { color: colores.rojo, marginTop: 12 },
  tabla: { marginTop: 12, borderWidth: 1, borderColor: colores.grisBorde, borderRadius: 8 },
  fila: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colores.grisBorde },
  filaTitulo: { backgroundColor: colores.gris },
  celda: { width: 120, padding: 8, fontSize: 12 },
  celdaTitulo: { fontWeight: 'bold', color: colores.verde },
});
