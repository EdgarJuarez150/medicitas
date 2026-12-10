import { useState } from 'react';
import { hoy, Cita, Estado } from '../models/Cita';
import { Rol } from '../models/Usuario';
import { CitasVM } from './useCitasViewModel';

export default function useDetalleViewModel(citasVM: CitasVM, cita: Cita | undefined, rol: Rol) {
  const [verCancelar, setVerCancelar] = useState(false);
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');
  const [trabajando, setTrabajando] = useState(false);

  const terminada = cita?.estado === 'atendida' || cita?.estado === 'no_asistio';
  const yaLlego = cita !== undefined && cita.fecha <= hoy();

  async function hacer(operacion: Promise<string>): Promise<boolean> {
    setError('');
    setAviso('');
    setTrabajando(true);
    const mensaje = await operacion;
    setTrabajando(false);
    setError(mensaje);
    return mensaje === '';
  }

  async function cambiarEstado(estado: Estado): Promise<void> {
    if (!cita) return;
    if (rol === 'doctor' && (estado === 'atendida' || estado === 'no_asistio')) {
      hacer(citasVM.marcarAsistencia(cita.id, estado));
    } else if (await hacer(citasVM.cambiarEstado(cita.id, estado)) && estado === 'confirmada') {
      setAviso('Cita confirmada. Recordatorio programado 1 hora antes.');
    }
  }

  async function cancelar(): Promise<boolean> {
    setVerCancelar(false);
    if (!cita) return false;
    return hacer(citasVM.eliminarCita(cita.id));
  }

  return { terminada, yaLlego, cambiarEstado, cancelar, verCancelar, setVerCancelar, aviso, error, trabajando };
}
