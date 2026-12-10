import { fechaBonita } from './Cita';

// MODELO: datos para llamar o mandar WhatsApp al paciente

// Lada de México para WhatsApp
const LADA = '52';

// Enlace para abrir el marcador del teléfono
export function enlaceLlamada(telefono) {
  return 'tel:' + telefono;
}

// Mensaje de recordatorio con el nombre, la fecha y la hora
export function mensajeCita(paciente, cita) {
  return 'Hola ' + paciente.nombre + ', le recordamos su cita en MediCitas el ' +
    fechaBonita(cita.fecha).toLowerCase() + ' a las ' + cita.hora +
    '. Por favor responda para confirmar su asistencia.';
}

// Enlace de WhatsApp con la lada 52 y el mensaje ya escrito
export function enlaceWhatsApp(telefono, mensaje) {
  return 'https://wa.me/' + LADA + telefono + '?text=' + encodeURIComponent(mensaje);
}
