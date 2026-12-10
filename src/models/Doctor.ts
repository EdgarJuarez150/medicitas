export interface Doctor {
  id: number;
  nombre: string;
  correo: string;
  especialidad: string;
  hora_inicio: string;
  hora_fin: string;
  dias: string;
  activo: boolean;
  perfil_id: string | null;
}

export const nombresDias = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

export function listaDias(dias: string): number[] {
  return dias.split(',').filter((d) => d !== '').map(Number);
}

const formatoHora = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

export function validarHorario(inicio: string, fin: string, dias: number[]): string {
  if (!formatoHora.test(inicio) || !formatoHora.test(fin)) return 'Las horas deben tener el formato HH:MM (ej. 09:00).';
  if (inicio >= fin) return 'La hora de inicio debe ser antes que la de fin.';
  if (dias.length === 0) return 'Elige al menos un día de atención.';
  return '';
}
