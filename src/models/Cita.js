// MODELO: pacientes, citas de prueba y funciones para las fechas

export const pacientes = [
  { id: 1, nombre: 'Ana Torres', telefono: '351 123 4567' },
  { id: 2, nombre: 'Carlos Herrera', telefono: '351 876 2210' },
  { id: 3, nombre: 'Jorge Castillo', telefono: '351 402 3398' },
  { id: 4, nombre: 'Luis Ramírez', telefono: '351 234 5678' },
  { id: 5, nombre: 'Mariana López', telefono: '351 559 7812' },
  { id: 6, nombre: 'Sofía Mendoza', telefono: '351 318 6604' },
];

// Horarios del consultorio (cada 30 minutos)
export const horarios = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
];

// Las fechas se guardan como texto 'AAAA-MM-DD' para poder compararlas
function aTexto(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return fecha.getFullYear() + '-' + mes + '-' + dia;
}

// Fecha de hoy, por ejemplo '2026-11-16'
export function hoy() {
  return aTexto(new Date());
}

// Suma (o resta) dias a una fecha
export function sumarDias(fecha, dias) {
  const partes = fecha.split('-');
  const nueva = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]) + dias);
  return aTexto(nueva);
}

const nombresDias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const nombresMeses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
  'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// '2026-11-16' -> 'Lunes 16 de noviembre'
export function fechaBonita(fecha) {
  const partes = fecha.split('-');
  const f = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
  return nombresDias[f.getDay()] + ' ' + f.getDate() + ' de ' + nombresMeses[f.getMonth()];
}

// Citas de prueba (hoy y mañana)
export const citasIniciales = [
  { id: 1, pacienteId: 1, fecha: hoy(), hora: '09:00', motivo: 'Consulta general', estado: 'confirmada' },
  { id: 2, pacienteId: 4, fecha: hoy(), hora: '10:00', motivo: 'Dolor de garganta', estado: 'pendiente' },
  { id: 3, pacienteId: 6, fecha: hoy(), hora: '11:30', motivo: 'Revisión de estudio', estado: 'confirmada' },
  { id: 4, pacienteId: 3, fecha: hoy(), hora: '12:30', motivo: 'Control de presión', estado: 'pendiente' },
  { id: 5, pacienteId: 5, fecha: hoy(), hora: '16:00', motivo: 'Consulta general', estado: 'pendiente' },
  { id: 6, pacienteId: 2, fecha: sumarDias(hoy(), 1), hora: '10:00', motivo: 'Consulta general', estado: 'pendiente' },
];
