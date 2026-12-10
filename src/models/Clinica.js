// =====================================================================
// ARCHIVO: src/models/Clinica.js
// CAPA: MODELO (datos)
// QUÉ HACE: datos de la clínica (nombre, dirección, horario y coordenadas)
//           para mostrarla en el mapa.
// LO USAN:
//   - src/views/UbicacionView.js → pone el marcador del mapa en estas coordenadas
//   - src/viewmodels/useUbicacionViewModel.js → arma el enlace de "Cómo llegar"
// =====================================================================

// Ubicación de EJEMPLO sobre la Av. 5 de Mayo, Centro, Zamora, Mich.
// Para poner la ubicación real: en Google Maps mantén presionado el lugar
// y copia los dos números (latitud, longitud).
export const clinica = {
  nombre: 'Consultorio MediCitas',
  direccion: 'Av. 5 de Mayo, Centro, 59600 Zamora de Hidalgo, Mich.',
  horario: 'Lunes a sábado, 9:00 a 18:00',
  latitud: 19.98685,
  longitud: -102.28405,
};
