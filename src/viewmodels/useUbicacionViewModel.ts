import { useEffect, useState } from 'react';
import { Linking, Platform } from 'react-native';
import * as Location from 'expo-location';
import { clinica } from '../models/Clinica';
import { distanciaKm, textoDistancia } from '../models/Distancia';

export default function useUbicacionViewModel() {
  const [aviso, setAviso] = useState('');
  const [distancia, setDistancia] = useState('');
  const [buscando, setBuscando] = useState(false);

  async function calcularDistancia(): Promise<void> {
    setBuscando(true);
    setDistancia('');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setDistancia('Activa el permiso de ubicación para ver qué tan lejos estás.');
        return;
      }
      if (!(await Location.hasServicesEnabledAsync())) {
        setDistancia('El GPS está apagado. Actívalo para ver la distancia.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setDistancia(textoDistancia(distanciaKm(pos.coords.latitude, pos.coords.longitude, clinica.latitud, clinica.longitud)));
    } catch {
      setDistancia('No se pudo obtener tu ubicación.');
    } finally {
      setBuscando(false);
    }
  }

  useEffect(() => { calcularDistancia(); }, []);

  function comoLlegar(): void {
    const destino = clinica.latitud + ',' + clinica.longitud;
    const enlace = Platform.OS === 'ios'
      ? 'http://maps.apple.com/?daddr=' + destino
      : 'https://www.google.com/maps/dir/?api=1&destination=' + destino;

    Linking.openURL(enlace).catch(() => setAviso('No se pudo abrir la app de mapas.'));
  }

  return { clinica, aviso, comoLlegar, distancia, buscando, calcularDistancia };
}
