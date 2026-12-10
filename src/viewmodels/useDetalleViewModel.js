// =====================================================================
// ARCHIVO: src/viewmodels/useDetalleViewModel.js
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: lógica del detalle de una cita: qué botones de estado se
//           pueden usar, cambiar el estado y cancelar la cita.
// USA:
//   - src/models/Cita.js → hoy()
//   - citasVM (src/viewmodels/useCitasViewModel.js, llega desde App.js → DetalleView)
//       → cambiarEstado() y eliminarCita()
// LO USA:
//   - src/views/DetalleView.js
// =====================================================================

import { useState } from 'react';
import { hoy } from '../models/Cita';

export default function useDetalleViewModel(citasVM, cita) {
  const [verCancelar, setVerCancelar] = useState(false); // diálogo "¿Cancelar esta cita?"
  const [aviso, setAviso] = useState('');                // mensaje verde (todo bien)
  const [error, setError] = useState('');                // mensaje rojo (algo falló)

  // REGLAS DE NEGOCIO
  // - Una cita "terminada" (atendida o no asistió) ya no se edita ni se cancela: queda en el historial.
  // - Solo se puede marcar Atendida / No asistió cuando ya llegó el día de la cita.
  const terminada = cita ? cita.estado === 'atendida' || cita.estado === 'no_asistio' : false;
  const yaLlego = cita ? cita.fecha <= hoy() : false;

  // Cambia el estado (→ useCitasViewModel.js → BD y notificaciones) y muestra el resultado.
  // Si se confirmó, useCitasViewModel regresa '' cuando el recordatorio se programó,
  // o un aviso si no se pudo (permiso negado, cita en menos de 1 hora).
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

  // Borra la cita (→ useCitasViewModel.js → BD). Regresa true si se pudo, para que la vista regrese.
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
