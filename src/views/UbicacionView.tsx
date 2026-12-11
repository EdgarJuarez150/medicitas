import { View, ScrollView, StyleSheet, Platform } from 'react-native';
import { Text, Button } from 'react-native-paper';
import useUbicacionViewModel from '../viewmodels/useUbicacionViewModel';
import Encabezado from '../components/Encabezado';
import MapaEstatico from '../components/MapaEstatico';
import { colores } from '../theme';

const Mapas = Platform.OS === 'ios' ? require('react-native-maps') : null;

export default function UbicacionView(props: { alRegresar: () => void }) {
  const vm = useUbicacionViewModel();
  const { clinica } = vm;

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <Encabezado titulo="Ubicación" alRegresar={props.alRegresar} />

      {Mapas ? (
      <View style={styles.marcoMapa}>
        <Mapas.default
          style={styles.mapa}
          initialRegion={{
            latitude: clinica.latitud,
            longitude: clinica.longitud,
            latitudeDelta: 0.006,
            longitudeDelta: 0.006,
          }}
        >
          <Mapas.Marker
            coordinate={{ latitude: clinica.latitud, longitude: clinica.longitud }}
            title={clinica.nombre}
            description={clinica.direccion}
          />
        </Mapas.default>
      </View>
      ) : (
        <View style={styles.marcoMapa}>
          <MapaEstatico latitud={clinica.latitud} longitud={clinica.longitud} alto={320} />
        </View>
      )}

      <View style={styles.tarjeta}>
        <Text style={styles.nombre}>{clinica.nombre}</Text>
        <Text style={styles.etiqueta}>Dirección</Text>
        <Text style={styles.dato}>{clinica.direccion}</Text>
        <Text style={styles.etiqueta}>Horario</Text>
        <Text style={styles.dato}>{clinica.horario}</Text>
        <View style={styles.filaDistancia}>
          <Text style={styles.distancia}>{vm.buscando ? 'Calculando tu distancia…' : vm.distancia}</Text>
          {!vm.buscando && <Button compact icon="crosshairs-gps" onPress={vm.calcularDistancia}>Actualizar</Button>}
        </View>
      </View>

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
  filaDistancia: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  distancia: { flex: 1, color: colores.verde, fontWeight: 'bold' },
});
