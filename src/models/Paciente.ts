export interface Paciente {
  id: number;
  nombre: string;
  telefono: string;
}

export function formatoTelefono(telefono: string): string {
  return telefono.slice(0, 3) + ' ' + telefono.slice(3, 6) + ' ' + telefono.slice(6);
}

export function validarPaciente(nombre: string, telefono: string, pacientes: Paciente[], idIgnorar: number | null): string {
  if (nombre.trim().length < 3) return 'Escribe el nombre completo del paciente.';
  if (!/^[0-9]{10}$/.test(telefono)) return 'El teléfono debe tener 10 dígitos.';
  if (pacientes.some((p) => p.telefono === telefono && p.id !== idIgnorar)) return 'Ya existe un paciente con ese teléfono.';
  return '';
}
