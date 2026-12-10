// =====================================================================
// ARCHIVO: src/viewmodels/useContactoViewModel.js
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: lógica de los botones "Llamar" y "WhatsApp" del detalle de la cita.
// USA:
//   - Linking (React Native)  → abre el marcador del teléfono o WhatsApp
//   - src/models/Cita.js      → fechaBonita() para escribir la fecha en el mensaje
// LO USA:
//   - src/views/DetalleView.js → le pasa el paciente y la cita que se están viendo
// =====================================================================

import { useState } from 'react';
import { Linking } from 'react-native';
import { fechaBonita } from '../models/Cita';

const LADA = '52'; // lada de México, WhatsApp la necesita antes del número

export default function useContactoViewModel(paciente, cita) {
  const [aviso, setAviso] = useState(''); // mensaje rojo si algo no se pudo abrir

  // Abre el marcador del celular con el número del paciente ("tel:3511234567")
  function llamar() {
    Linking.openURL('tel:' + paciente.telefono)
      .catch(() => setAviso('No se pudo abrir el teléfono en este dispositivo.'));
  }

  // Arma el mensaje de recordatorio y abre el chat de WhatsApp con él ya escrito.
  // encodeURIComponent convierte espacios y acentos para que funcionen en el enlace.
  function enviarWhatsApp() {
    const mensaje = 'Hola ' + paciente.nombre + ', le recordamos su cita en MediCitas el ' +
      fechaBonita(cita.fecha).toLowerCase() + ' a las ' + cita.hora +
      '. Por favor responda para confirmar su asistencia.';
    const enlace = 'https://wa.me/' + LADA + paciente.telefono + '?text=' + encodeURIComponent(mensaje);

    Linking.openURL(enlace)
      .catch(() => setAviso('No se pudo abrir WhatsApp. Revisa que esté instalado.'));
  }

  return { aviso, llamar, enviarWhatsApp, cerrarAviso: () => setAviso('') };
}
