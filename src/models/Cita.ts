export type Estado = 'pendiente' | 'confirmada' | 'atendida' | 'no_asistio';

export interface Cita {
  id: number;
  pacienteId: number;
  fecha: string;
  hora: string;
  motivo: string;
  estado: Estado;
}

export const horarios: string[] = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
];

export const nombresEstado: Record<Estado, string> = {
  pendiente: 'Pendiente',
  confirmada: 'Confirmada',
  atendida: 'Atendida',
  no_asistio: 'No asistió',
};

function aTexto(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return fecha.getFullYear() + '-' + mes + '-' + dia;
}

export function hoy(): string {
  return aTexto(new Date());
}

export function horaActual(): string {
  const ahora = new Date();
  return String(ahora.getHours()).padStart(2, '0') + ':' + String(ahora.getMinutes()).padStart(2, '0');
}

export function sumarDias(fecha: string, dias: number): string {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return aTexto(new Date(anio, mes - 1, dia + dias));
}

export function fechaHora(cita: Cita): Date {
  const [anio, mes, dia] = cita.fecha.split('-').map(Number);
  const [hora, minuto] = cita.hora.split(':').map(Number);
  return new Date(anio, mes - 1, dia, hora, minuto);
}

const nombresDias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const nombresMeses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
  'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export function fechaBonita(fecha: string): string {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const f = new Date(anio, mes - 1, dia);
  return nombresDias[f.getDay()] + ' ' + f.getDate() + ' de ' + nombresMeses[f.getMonth()];
}

export const citasIniciales: Cita[] = [
  { id: 1, pacienteId: 1, fecha: sumarDias(hoy(), -1), hora: '09:00', motivo: 'Consulta general', estado: 'atendida' },
  { id: 2, pacienteId: 4, fecha: sumarDias(hoy(), -1), hora: '10:00', motivo: 'Dolor de garganta', estado: 'no_asistio' },
  { id: 3, pacienteId: 1, fecha: hoy(), hora: '09:00', motivo: 'Revisión de resultados', estado: 'confirmada' },
  { id: 4, pacienteId: 6, fecha: hoy(), hora: '11:30', motivo: 'Revisión de estudio', estado: 'confirmada' },
  { id: 5, pacienteId: 3, fecha: hoy(), hora: '12:30', motivo: 'Control de presión', estado: 'pendiente' },
  { id: 6, pacienteId: 5, fecha: hoy(), hora: '16:00', motivo: 'Consulta general', estado: 'pendiente' },
  { id: 7, pacienteId: 2, fecha: sumarDias(hoy(), 1), hora: '10:00', motivo: 'Consulta general', estado: 'pendiente' },
];
