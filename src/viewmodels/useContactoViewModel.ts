import { useState } from 'react';
import { Linking } from 'react-native';
import { fechaBonita, Cita } from '../models/Cita';
import { Paciente } from '../models/Paciente';

const LADA = '52';

export default function useContactoViewModel(paciente: Paciente | null | undefined, cita: Cita | undefined) {
  const [aviso, setAviso] = useState('');

  function llamar(): void {
    if (!paciente) return;
    Linking.openURL('tel:' + paciente.telefono)
      .catch(() => setAviso('No se pudo abrir el teléfono en este dispositivo.'));
  }

  function enviarWhatsApp(): void {
    if (!paciente || !cita) return;
    const mensaje = 'Hola ' + paciente.nombre + ', le recordamos su cita en MediCitas el ' +
      fechaBonita(cita.fecha).toLowerCase() + ' a las ' + cita.hora +
      '. Por favor responda para confirmar su asistencia.';
    const enlace = 'https://wa.me/' + LADA + paciente.telefono + '?text=' + encodeURIComponent(mensaje);

    Linking.openURL(enlace)
      .catch(() => setAviso('No se pudo abrir WhatsApp. Revisa que esté instalado.'));
  }

  return { aviso, llamar, enviarWhatsApp, cerrarAviso: () => setAviso('') };
}
