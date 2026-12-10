// =====================================================================
// ARCHIVO: src/viewmodels/useDetalleViewModel.ts
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: lógica del detalle de una cita: qué botones de estado se
//           pueden usar, cambiar el estado y cancelar la cita.
// USA:
//   - src/models/Cita.ts → hoy() y los tipos Cita y Estado
//   - citasVM (src/viewmodels/useCitasViewModel.ts, llega desde App.tsx → DetalleView)
//       → cambiarEstado() y eliminarCita()
// LO USA:
//   - src/views/DetalleView.tsx
// =====================================================================

import { useState } from 'react';
import { hoy, Cita, Estado } from '../models/Cita';
import { CitasVM } from './useCitasViewModel';

export default function useDetalleViewModel(citasVM: CitasVM, cita: Cita | undefined) {
  const [verCancelar, setVerCancelar] = useState(false); // diálogo "¿Cancelar esta cita?"
  const [aviso, setAviso] = useState('');                // mensaje verde (todo bien)
  const [error, setError] = useState('');                // mensaje rojo (algo falló)

  // REGLAS DE NEGOCIO
  // - Una cita "terminada" (atendida o no asistió) ya no se edita ni se cancela: queda en el historial.
  // - Solo se puede marcar Atendida / No asistió cuando ya llegó el día de la cita.
  const terminada = cita?.estado === 'atendida' || cita?.estado === 'no_asistio';
  const yaLlego = cita !== undefined && cita.fecha <= hoy();

  // Cambia el estado (→ useCitasViewModel.ts → BD y notificaciones) y muestra el resultado.
  // Si se confirmó, useCitasViewModel regresa '' cuando el recordatorio se programó,
  // o un aviso si no se pudo (permiso negado, cita en menos de 1 hora).
  async function cambiarEstado(estado: Estado): Promise<void> {
    if (!cita) return;
    setAviso('');
    setError('');
    const mensaje = await citasVM.cambiarEstado(cita.id, estado);
    if (estado === 'confirmada' && mensaje === '') setAviso('Cita confirmada. Recordatorio programado 1 hora antes.');
    else if (mensaje !== '') setError(mensaje);
  }

  // Borra la cita (→ useCitasViewModel.ts → BD). Regresa true si se pudo, para que la vista regrese.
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
