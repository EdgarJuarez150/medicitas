import { useState } from 'react';
import { Linking } from 'react-native';
import { fechaBonita } from '../models/Cita';

const LADA = '52';

export default function useContactoViewModel(paciente, cita) {
  const [aviso, setAviso] = useState('');

  function llamar() {
    Linking.openURL('tel:' + paciente.telefono)
      .catch(() => setAviso('No se pudo abrir el teléfono en este dispositivo.'));
  }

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
