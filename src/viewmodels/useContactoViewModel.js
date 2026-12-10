import { useState } from 'react';
import { Linking } from 'react-native';
import { enlaceLlamada, mensajeCita, enlaceWhatsApp } from '../models/Contacto';

export default function useContactoViewModel(paciente, cita) {
  const [aviso, setAviso] = useState('');

  function llamar() {
    Linking.openURL(enlaceLlamada(paciente.telefono)).catch(() => {
      setAviso('No se pudo abrir el teléfono en este dispositivo.');
    });
  }

  function enviarWhatsApp() {
    const mensaje = mensajeCita(paciente, cita);
    Linking.openURL(enlaceWhatsApp(paciente.telefono, mensaje)).catch(() => {
      setAviso('No se pudo abrir WhatsApp. Revisa que esté instalado.');
    });
  }

  function cerrarAviso() {
    setAviso('');
  }

  return { aviso, llamar, enviarWhatsApp, cerrarAviso };
}
