import * as Notifications from 'expo-notifications';
import { fechaHora, fechaBonita } from './Cita';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const MINUTOS_ANTES = 60;

const nombreRecordatorio = (citaId) => 'cita-' + citaId;

async function tienePermiso() {
  const actual = await Notifications.getPermissionsAsync();
  if (actual.granted) return true;
  const respuesta = await Notifications.requestPermissionsAsync();
  return respuesta.granted;
}

export async function programarRecordatorio(cita, paciente) {
  try {
    const cuando = new Date(fechaHora(cita).getTime() - MINUTOS_ANTES * 60 * 1000);
    if (cuando <= new Date()) {
      return 'La cita es en menos de 1 hora; no se programó recordatorio.';
    }

    if (!(await tienePermiso())) {
      return 'Cita confirmada, pero no se programó el recordatorio: activa las notificaciones de Expo Go en Ajustes.';
    }

    await cancelarRecordatorio(cita.id);
    await Notifications.scheduleNotificationAsync({
      identifier: nombreRecordatorio(cita.id),
      content: {
        title: 'Cita en 1 hora',
        body: paciente.nombre + ' · ' + fechaBonita(cita.fecha) + ' a las ' + cita.hora + ' · ' + cita.motivo,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: cuando },
    });
    return '';
  } catch (e) {
    return 'No se pudo programar el recordatorio.';
  }
}

export async function cancelarRecordatorio(citaId) {
  try {
    await Notifications.cancelScheduledNotificationAsync(nombreRecordatorio(citaId));
  } catch (e) {
  }
}
