import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, Button, IconButton } from 'react-native-paper';
import MapView, { Marker } from 'react-native-maps';
import useUbicacionViewModel from '../viewmodels/useUbicacionViewModel';
import { colores } from '../theme';

export default function UbicacionView(props) {
  const vm = useUbicacionViewModel();
  const { clinica } = vm;

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <View style={styles.encabezado}>
        <IconButton icon="chevron-left" onPress={props.alRegresar} />
        <Text style={styles.titulo}>Ubicación</Text>
      </View>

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
          <Marker
            coordinate={{ latitude: clinica.latitud, longitude: clinica.longitud }}
            title={clinica.nombre}
            description={clinica.direccion}
          />
        </MapView>
      </View>

      <View style={styles.tarjeta}>
        <Text style={styles.nombre}>{clinica.nombre}</Text>
        <Text style={styles.etiqueta}>Dirección</Text>
        <Text style={styles.dato}>{clinica.direccion}</Text>
        <Text style={styles.etiqueta}>Horario</Text>
        <Text style={styles.dato}>{clinica.horario}</Text>
      </View>

      <Button mode="contained" icon="directions" onPress={vm.comoLlegar}>Cómo llegar</Button>
      {vm.aviso !== '' && <Text style={styles.error}>{vm.aviso}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { backgroundColor: colores.blanco },
  contenedor: { padding: 24, paddingTop: 50, paddingBottom: 40 },
  encabezado: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  titulo: { fontSize: 22, fontWeight: 'bold', color: colores.verde },
  marcoMapa: { height: 320, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: colores.grisBorde },
  mapa: { flex: 1 },
  tarjeta: { backgroundColor: colores.gris, borderRadius: 12, padding: 16, marginVertical: 16 },
  nombre: { fontSize: 18, fontWeight: 'bold' },
  etiqueta: { color: colores.textoGris, fontSize: 12, marginTop: 10 },
  dato: { fontWeight: 'bold' },
  error: { color: colores.rojo, textAlign: 'center', marginTop: 10 },
});
