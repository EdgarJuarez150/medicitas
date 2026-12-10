import { useState } from 'react';
import { hoy } from '../models/Cita';

export default function useDetalleViewModel(citasVM, cita) {
  const [verCancelar, setVerCancelar] = useState(false);
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');

  const terminada = cita ? cita.estado === 'atendida' || cita.estado === 'no_asistio' : false;
  const yaLlego = cita ? cita.fecha <= hoy() : false;

  async function cambiarEstado(estado) {
    setAviso('');
    setError('');
    const mensaje = await citasVM.cambiarEstado(cita.id, estado);
    if (estado === 'confirmada') {
      if (mensaje === '') setAviso('Cita confirmada. Recordatorio programado 1 hora antes.');
      else setError(mensaje);
    } else if (mensaje !== '') {
      setError(mensaje);
    }
  }

  function cancelar() {
    setVerCancelar(false);
    const mensaje = citasVM.eliminarCita(cita.id);
    if (mensaje !== '') {
      setError(mensaje);
      return false;
    }
    return true;
  }

  return { terminada, yaLlego, cambiarEstado, cancelar, verCancelar, setVerCancelar, aviso, error };
}
