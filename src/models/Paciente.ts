export interface Paciente {
  id: number;
  nombre: string;
  telefono: string;
}

export const pacientesIniciales: Paciente[] = [
  { id: 1, nombre: 'Ana Torres', telefono: '3511234567' },
  { id: 2, nombre: 'Carlos Herrera', telefono: '3518762210' },
  { id: 3, nombre: 'Jorge Castillo', telefono: '3514023398' },
  { id: 4, nombre: 'Luis Ramírez', telefono: '3512345678' },
  { id: 5, nombre: 'Mariana López', telefono: '3515597812' },
  { id: 6, nombre: 'Sofía Mendoza', telefono: '3513186604' },
];

export function formatoTelefono(telefono: string): string {
  return telefono.slice(0, 3) + ' ' + telefono.slice(3, 6) + ' ' + telefono.slice(6);
}

export function validarPaciente(nombre: string, telefono: string, pacientes: Paciente[], idIgnorar: number | null): string {
  if (nombre.trim().length < 3) return 'Escribe el nombre completo del paciente.';
  if (telefono.length !== 10) return 'El teléfono debe tener 10 dígitos.';

  const repetido = pacientes.some((p) => p.telefono === telefono && p.id !== idIgnorar);
  if (repetido) return 'Ya existe un paciente con ese teléfono.';

  return '';
}
