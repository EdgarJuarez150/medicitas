// =====================================================================
// ARCHIVO: src/models/Notificaciones.ts
// CAPA: MODELO (acceso a un recurso del celular)
// QUÉ HACE: pide permiso de notificaciones y programa o cancela el
//           recordatorio de una cita (1 hora antes).
// USA:
//   - expo-notifications (librería) → notificaciones locales del celular
//   - src/models/Cita.ts            → tipo Cita, fechaHora() y fechaBonita()
//   - src/models/Paciente.ts        → tipo Paciente
// LO USA:
//   - src/viewmodels/useCitasViewModel.ts → al confirmar, editar, cambiar estado,
//     cancelar una cita o eliminar un paciente
// =====================================================================

import * as Notifications from 'expo-notifications';
import { Cita, fechaHora, fechaBonita } from './Cita';
import { Paciente } from './Paciente';

// Muestra la notificación aunque la app esté abierta en ese momento
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const MINUTOS_ANTES = 60; // el recordatorio sale 1 hora antes de la cita

// Cada recordatorio usa el id de su cita como nombre ('cita-15').
// Así se puede cancelar después sin guardar nada extra en la BD.
const nombreRecordatorio = (citaId: number): string => 'cita-' + citaId;

// Pide permiso (solo la primera vez sale el mensaje del sistema).
// Regresa true si el usuario lo dio.
async function tienePermiso(): Promise<boolean> {
  const actual = await Notifications.getPermissionsAsync();
  if (actual.granted) return true;
  const respuesta = await Notifications.requestPermissionsAsync();
  return respuesta.granted;
}

// Programa el recordatorio de una cita confirmada.
// Regresa '' si se programó, o un aviso explicando por qué no.
// ← La llama src/viewmodels/useCitasViewModel.ts (cambiarEstado y editarCita)
export async function programarRecordatorio(cita: Cita, paciente: Paciente | undefined): Promise<string> {
  try {
    const cuando = new Date(fechaHora(cita).getTime() - MINUTOS_ANTES * 60 * 1000);
    if (cuando <= new Date()) {
      return 'La cita es en menos de 1 hora; no se programó recordatorio.';
    }

    if (!(await tienePermiso())) {
      return 'Cita confirmada, pero no se programó el recordatorio: activa las notificaciones de Expo Go en Ajustes.';
    }

    await cancelarRecordatorio(cita.id); // por si ya había uno (al editar la cita)
    await Notifications.scheduleNotificationAsync({
      identifier: nombreRecordatorio(cita.id),
      content: {
        title: 'Cita en 1 hora',
        body: (paciente ? paciente.nombre : 'Paciente') + ' · ' + fechaBonita(cita.fecha) +
          ' a las ' + cita.hora + ' · ' + cita.motivo,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: cuando },
    });
    return '';
  } catch (e) {
    return 'No se pudo programar el recordatorio.';
  }
}

// Quita el recordatorio de una cita (si no había, no pasa nada).
// ← La llama src/viewmodels/useCitasViewModel.ts
export async function cancelarRecordatorio(citaId: number): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(nombreRecordatorio(citaId));
  } catch (e) {
    // Si falla no es grave: solo significa que no había recordatorio
  }
}
