import { useState } from 'react';
import { View, Image, StyleSheet, LayoutChangeEvent } from 'react-native';
import { Text, Icon } from 'react-native-paper';
import { colores } from '../theme';

const TAM = 256;
const ZOOM = 16;

function aPixel(latitud: number, longitud: number, zoom: number) {
  const n = 2 ** zoom;
  const lat = (latitud * Math.PI) / 180;
  const x = ((longitud + 180) / 360) * n * TAM;
  const y = ((1 - Math.log(Math.tan(lat) + 1 / Math.cos(lat)) / Math.PI) / 2) * n * TAM;
  return { x, y };
}

export default function MapaEstatico(props: { latitud: number; longitud: number; alto: number }) {
  const [ancho, setAncho] = useState(0);
  const [error, setError] = useState(false);
  const centro = aPixel(props.latitud, props.longitud, ZOOM);
  const izquierda = centro.x - ancho / 2;
  const arriba = centro.y - props.alto / 2;

  const mosaicos: { x: number; y: number }[] = [];
  if (ancho > 0) {
    for (let tx = Math.floor(izquierda / TAM); tx <= Math.floor((izquierda + ancho) / TAM); tx++) {
      for (let ty = Math.floor(arriba / TAM); ty <= Math.floor((arriba + props.alto) / TAM); ty++) {
        mosaicos.push({ x: tx, y: ty });
      }
    }
  }

  return (
    <View style={[styles.marco, { height: props.alto }]} onLayout={(e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)}>
      {mosaicos.map((m) => (
        <Image
          key={`${m.x}-${m.y}`}
          source={{ uri: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${ZOOM}/${m.y}/${m.x}` }}
          style={[styles.mosaico, { left: m.x * TAM - izquierda, top: m.y * TAM - arriba }]}
          onError={() => setError(true)}
        />
      ))}
      {ancho > 0 && (
        <View style={[styles.marcador, { left: ancho / 2 - 22, top: props.alto / 2 - 44 }]} pointerEvents="none">
          <Icon source="map-marker" size={44} color={colores.rojo} />
        </View>
      )}
      {error && <Text style={styles.aviso}>No se pudo cargar el mapa. Revisa tu conexión.</Text>}
      <Text style={styles.creditos}>Mapa: © Esri</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  marco: { overflow: 'hidden', backgroundColor: colores.gris },
  mosaico: { position: 'absolute', width: TAM, height: TAM },
  marcador: { position: 'absolute' },
  aviso: { position: 'absolute', top: 8, left: 8, right: 8, textAlign: 'center', backgroundColor: colores.blanco, padding: 6, borderRadius: 6, fontSize: 12 },
  creditos: { position: 'absolute', right: 4, bottom: 2, fontSize: 9, color: '#555', backgroundColor: 'rgba(255,255,255,0.7)', paddingHorizontal: 3 },
});
