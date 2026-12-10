// =====================================================================
// ARCHIVO: src/views/UbicacionView.tsx
// CAPA: VISTA (lo que se ve)
// QUÉ HACE: muestra un mapa con la ubicación de la clínica, su dirección
//           y el botón "Cómo llegar". La ven recepción y doctor.
// USA:
//   - react-native-maps (librería)            → el mapa y el marcador
//   - src/viewmodels/useUbicacionViewModel.ts → datos de la clínica y "Cómo llegar"
//       (que a su vez lee src/models/Clinica.ts)
//   - src/components/Encabezado.tsx → flecha de regresar y título
//   - src/theme.ts → colores
// RECIBE DE App.tsx (props):
//   - alRegresar → App.tsx regresa a src/views/InicioView.tsx
// =====================================================================

import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, Button } from 'react-native-paper';
import MapView, { Marker } from 'react-native-maps';
import useUbicacionViewModel from '../viewmodels/useUbicacionViewModel';
import Encabezado from '../components/Encabezado';
import { colores } from '../theme';

export default function UbicacionView(props: { alRegresar: () => void }) {
  const vm = useUbicacionViewModel();
  const { clinica } = vm; // ← datos de src/models/Clinica.ts

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <Encabezado titulo="Ubicación" alRegresar={props.alRegresar} />

      {/* Mapa centrado en la clínica. latitudeDelta/longitudeDelta = qué tanto zoom tiene
          (más chico = más cerca). En iPhone usa Apple Maps y en Android Google Maps. */}
      <View style={styles.marcoMapa}>
        <MapView
          style={styles.mapa}
          initialRegion={{
            latitude: clinica.latitud,
            longitude: clinica.longitud,
            latitudeDelta: 0.006,
            longitudeDelta: 0.006,
          }}
        >
          {/* Pin rojo en la clínica; al tocarlo muestra el nombre y la dirección */}
          <Marker
            coordinate={{ latitude: clinica.latitud, longitude: clinica.longitud }}
            title={clinica.nombre}
            description={clinica.direccion}
          />
        </MapView>
      </View>

      {/* Datos de la clínica */}
      <View style={styles.tarjeta}>
        <Text style={styles.nombre}>{clinica.nombre}</Text>
        <Text style={styles.etiqueta}>Dirección</Text>
        <Text style={styles.dato}>{clinica.direccion}</Text>
        <Text style={styles.etiqueta}>Horario</Text>
        <Text style={styles.dato}>{clinica.horario}</Text>
      </View>

      {/* → useUbicacionViewModel.ts abre la app de mapas con la ruta */}
      <Button mode="contained" icon="directions" onPress={vm.comoLlegar}>Cómo llegar</Button>
      {vm.aviso !== '' && <Text style={styles.error}>{vm.aviso}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { backgroundColor: colores.blanco },
  contenedor: { padding: 24, paddingTop: 50, paddingBottom: 40 },
  marcoMapa: { height: 320, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: colores.grisBorde },
  mapa: { flex: 1 },
  tarjeta: { backgroundColor: colores.gris, borderRadius: 12, padding: 16, marginVertical: 16 },
  nombre: { fontSize: 18, fontWeight: 'bold' },
  etiqueta: { color: colores.textoGris, fontSize: 12, marginTop: 10 },
  dato: { fontWeight: 'bold' },
  error: { color: colores.rojo, textAlign: 'center', marginTop: 10 },
});
