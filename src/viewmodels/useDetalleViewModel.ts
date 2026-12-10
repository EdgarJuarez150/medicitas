import { useState } from 'react';
import { hoy, Cita, Estado } from '../models/Cita';
import { CitasVM } from './useCitasViewModel';

export default function useDetalleViewModel(citasVM: CitasVM, cita: Cita | undefined) {
  const [verCancelar, setVerCancelar] = useState(false);
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');

  const terminada = cita?.estado === 'atendida' || cita?.estado === 'no_asistio';
  const yaLlego = cita !== undefined && cita.fecha <= hoy();

  async function cambiarEstado(estado: Estado): Promise<void> {
    if (!cita) return;
    setAviso('');
    setError('');
    const mensaje = await citasVM.cambiarEstado(cita.id, estado);
    if (estado === 'confirmada' && mensaje === '') setAviso('Cita confirmada. Recordatorio programado 1 hora antes.');
    else if (mensaje !== '') setError(mensaje);
  }

  function cancelar(): boolean {
    setVerCancelar(false);
    if (!cita) return false;
    const mensaje = citasVM.eliminarCita(cita.id);
    if (mensaje !== '') {
      setError(mensaje);
      return false;
    }
    return true;
  }

  return { terminada, yaLlego, cambiarEstado, cancelar, verCancelar, setVerCancelar, aviso, error };
}
