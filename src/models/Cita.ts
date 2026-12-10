// =====================================================================
// ARCHIVO: src/models/Cita.ts
// CAPA: MODELO (datos)
// QUÉ HACE: tipo de una cita, horarios del consultorio, estados, funciones
//           de fecha y hora, y las citas de prueba.
// LO USAN:
//   - src/models/database.ts        → citasIniciales (datos de prueba)
//   - src/models/Notificaciones.ts  → fechaHora() y fechaBonita()
//   - src/viewmodels/useInicioViewModel.ts       → hoy() y sumarDias()
//   - src/viewmodels/useFormCitaViewModel.ts     → hoy(), sumarDias() y horaActual()
//   - src/viewmodels/useFormPacienteViewModel.ts → hoy()
//   - src/viewmodels/useDetalleViewModel.ts      → hoy()
//   - src/viewmodels/useContactoViewModel.ts     → fechaBonita()
//   - src/components/EtiquetaEstado.tsx → nombresEstado
//   - src/views/*.tsx → fechaBonita(), horarios
// =====================================================================

// Los 4 estados posibles de una cita. TypeScript no deja escribir otro valor.
// La tabla "citas" de src/models/database.ts también los revisa con CHECK.
export type Estado = 'pendiente' | 'confirmada' | 'atendida' | 'no_asistio';

// Forma de una cita. Es igual a una fila de la tabla "citas".
export interface Cita {
  id: number;
  pacienteId: number; // id de un paciente de la tabla "pacientes"
  fecha: string;      // 'AAAA-MM-DD'
  hora: string;       // '09:00'
  motivo: string;
  estado: Estado;
}

// Horarios del consultorio, cada 30 minutos (los botones de hora del formulario)
export const horarios: string[] = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
];

// Cómo se muestra cada estado en pantalla.
// Record<Estado, string> obliga a que estén los 4 estados.
export const nombresEstado: Record<Estado, string> = {
  pendiente: 'Pendiente',
  confirmada: 'Confirmada',
  atendida: 'Atendida',
  no_asistio: 'No asistió',
};

// Convierte una fecha de JavaScript a texto 'AAAA-MM-DD'.
// Se guardan así porque como texto se pueden comparar y ordenar fácil.
function aTexto(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0'); // getMonth() empieza en 0
  const dia = String(fecha.getDate()).padStart(2, '0');
  return fecha.getFullYear() + '-' + mes + '-' + dia;
}

// Fecha de hoy como texto, por ejemplo '2026-12-08'
export function hoy(): string {
  return aTexto(new Date());
}

// Hora actual como texto, por ejemplo '15:07' (para bloquear horas que ya pasaron)
export function horaActual(): string {
  const ahora = new Date();
  return String(ahora.getHours()).padStart(2, '0') + ':' + String(ahora.getMinutes()).padStart(2, '0');
}

// Suma (o resta, si dias es negativo) días a una fecha en texto
export function sumarDias(fecha: string, dias: number): string {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return aTexto(new Date(anio, mes - 1, dia + dias)); // Date acomoda solo el cambio de mes
}

// Junta la fecha y la hora de una cita en un Date de JavaScript (para la notificación)
export function fechaHora(cita: Cita): Date {
  const [anio, mes, dia] = cita.fecha.split('-').map(Number);
  const [hora, minuto] = cita.hora.split(':').map(Number);
  return new Date(anio, mes - 1, dia, hora, minuto);
}

const nombresDias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const nombresMeses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
  'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// Fecha para mostrar en pantalla: '2026-12-08' → 'Martes 8 de diciembre'
export function fechaBonita(fecha: string): string {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const f = new Date(anio, mes - 1, dia);
  return nombresDias[f.getDay()] + ' ' + f.getDate() + ' de ' + nombresMeses[f.getMonth()];
}

// Citas de prueba (ayer, hoy y mañana). Solo se usan la PRIMERA vez que se abre la app.
// "pacienteId" apunta al id de un paciente de src/models/Paciente.ts
export const citasIniciales: Cita[] = [
  { id: 1, pacienteId: 1, fecha: sumarDias(hoy(), -1), hora: '09:00', motivo: 'Consulta general', estado: 'atendida' },
  { id: 2, pacienteId: 4, fecha: sumarDias(hoy(), -1), hora: '10:00', motivo: 'Dolor de garganta', estado: 'no_asistio' },
  { id: 3, pacienteId: 1, fecha: hoy(), hora: '09:00', motivo: 'Revisión de resultados', estado: 'confirmada' },
  { id: 4, pacienteId: 6, fecha: hoy(), hora: '11:30', motivo: 'Revisión de estudio', estado: 'confirmada' },
  { id: 5, pacienteId: 3, fecha: hoy(), hora: '12:30', motivo: 'Control de presión', estado: 'pendiente' },
  { id: 6, pacienteId: 5, fecha: hoy(), hora: '16:00', motivo: 'Consulta general', estado: 'pendiente' },
  { id: 7, pacienteId: 2, fecha: sumarDias(hoy(), 1), hora: '10:00', motivo: 'Consulta general', estado: 'pendiente' },
];
