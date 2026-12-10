// =====================================================================
// ARCHIVO: src/models/Clinica.ts
// CAPA: MODELO (datos)
// QUÉ HACE: datos de la clínica (nombre, dirección, horario y coordenadas)
//           para mostrarla en el mapa.
// LO USAN:
//   - src/views/UbicacionView.tsx → pone el marcador del mapa en estas coordenadas
//   - src/viewmodels/useUbicacionViewModel.ts → arma el enlace de "Cómo llegar"
// =====================================================================

// Ubicación de EJEMPLO sobre la Av. 5 de Mayo, Centro, Zamora, Mich.
// Para poner la ubicación real: en Google Maps mantén presionado el lugar
// y copia los dos números (latitud, longitud).
// Forma de los datos de la clínica (TypeScript revisa que no falte ninguno)
export interface Clinica {
  nombre: string;
  direccion: string;
  horario: string;
  latitud: number;
  longitud: number;
}

export const clinica: Clinica = {
  nombre: 'Consultorio MediCitas',
  direccion: 'Av. 5 de Mayo, Centro, 59600 Zamora de Hidalgo, Mich.',
  horario: 'Lunes a sábado, 9:00 a 18:00',
  latitud: 19.98685,
  longitud: -102.28405,
};
