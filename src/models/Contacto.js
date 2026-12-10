import { fechaBonita } from './Cita';

const LADA = '52';

export function enlaceLlamada(telefono) {
  return 'tel:' + telefono;
}

export function mensajeCita(paciente, cita) {
  return 'Hola ' + paciente.nombre + ', le recordamos su cita en MediCitas el ' +
    fechaBonita(cita.fecha).toLowerCase() + ' a las ' + cita.hora +
    '. Por favor responda para confirmar su asistencia.';
}

export function enlaceWhatsApp(telefono, mensaje) {
  return 'https://wa.me/' + LADA + telefono + '?text=' + encodeURIComponent(mensaje);
}
