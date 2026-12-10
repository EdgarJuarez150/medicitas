import { Doctor, listaDias } from './Doctor';

export type Estado = 'pendiente' | 'confirmada' | 'atendida' | 'no_asistio';

export interface Cita {
  id: number;
  paciente_id: number;
  doctor_id: number;
  fecha: string;
  hora: string;
  motivo: string;
  estado: Estado;
  creado_en: string;
  actualizado_en: string;
}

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

export function diaSemana(fecha: string): number {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return new Date(anio, mes - 1, dia).getDay();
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
  const f = new Date(Number(fecha.slice(0, 4)), Number(fecha.slice(5, 7)) - 1, Number(fecha.slice(8, 10)));
  return nombresDias[f.getDay()] + ' ' + f.getDate() + ' de ' + nombresMeses[f.getMonth()];
}

export function horariosDeDoctor(doctor: Doctor): string[] {
  const aMinutos = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
  const lista: string[] = [];
  for (let m = aMinutos(doctor.hora_inicio); m < aMinutos(doctor.hora_fin); m += 30) {
    lista.push(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'));
  }
  return lista;
}

export function atiendeEseDia(doctor: Doctor, fecha: string): boolean {
  return listaDias(doctor.dias).includes(diaSemana(fecha));
}
