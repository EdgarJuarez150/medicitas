export interface Clinica {
  nombre: string;
  direccion: string;
  horario: string;
  latitud: number;
  longitud: number;
}

export const clinica: Clinica = {
  nombre: 'Consultorio MediCitas',
  direccion: 'Av. 5 de Mayo, Centro, 59600 Zamora de Hidalgo, Mich.',
  horario: 'Lunes a sábado, 9:00 a 18:00',
  latitud: 19.98685,
  longitud: -102.28405,
};
