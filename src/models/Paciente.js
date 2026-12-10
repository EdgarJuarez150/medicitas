// =====================================================================
// ARCHIVO: src/models/Paciente.js
// CAPA: MODELO (datos)
// QUÉ HACE: pacientes de prueba, formato del teléfono y la validación
//           de los datos de un paciente.
// LO USAN:
//   - src/models/database.js → toma pacientesIniciales para llenar la BD la primera vez
//   - src/viewmodels/useFormPacienteViewModel.js → llama a validarPaciente()
//   - src/viewmodels/useFormCitaViewModel.js     → llama a validarPaciente()
//   - src/views/PacientesView.js y src/views/DetalleView.js → llaman a formatoTelefono()
// =====================================================================

// Pacientes de prueba. Solo se usan la PRIMERA vez que se abre la app,
// después los pacientes se leen de la base de datos (src/models/database.js).
export const pacientesIniciales = [
  { id: 1, nombre: 'Ana Torres', telefono: '3511234567' },
  { id: 2, nombre: 'Carlos Herrera', telefono: '3518762210' },
  { id: 3, nombre: 'Jorge Castillo', telefono: '3514023398' },
  { id: 4, nombre: 'Luis Ramírez', telefono: '3512345678' },
  { id: 5, nombre: 'Mariana López', telefono: '3515597812' },
  { id: 6, nombre: 'Sofía Mendoza', telefono: '3513186604' },
];

// Separa el teléfono para mostrarlo bonito: '3511234567' → '351 123 4567'
export function formatoTelefono(telefono) {
  return telefono.slice(0, 3) + ' ' + telefono.slice(3, 6) + ' ' + telefono.slice(6);
}

// Revisa que el nombre y el teléfono sean correctos.
// Regresa el mensaje de error, o '' (texto vacío) si todo está bien.
// "pacientes" es la lista actual (viene de src/viewmodels/useCitasViewModel.js)
// "idIgnorar" sirve para que al EDITAR no se compare el paciente consigo mismo.
// La BD (src/models/database.js) revisa lo mismo con CHECK y UNIQUE como segunda protección;
// aquí se revisa antes para mostrar un mensaje claro sin llegar a la BD.
export function validarPaciente(nombre, telefono, pacientes, idIgnorar) {
  if (nombre.trim().length < 3) return 'Escribe el nombre completo del paciente.';
  if (telefono.length !== 10) return 'El teléfono debe tener 10 dígitos.';

  // ¿Ya hay otro paciente con el mismo teléfono?
  const repetido = pacientes.some((p) => p.telefono === telefono && p.id !== idIgnorar);
  if (repetido) return 'Ya existe un paciente con ese teléfono.';

  return '';
}
