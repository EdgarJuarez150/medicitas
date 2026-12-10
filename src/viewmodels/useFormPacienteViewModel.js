// =====================================================================
// ARCHIVO: src/viewmodels/useFormPacienteViewModel.js
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: lógica del formulario "Nuevo paciente" / "Editar paciente".
// USA:
//   - src/models/Paciente.js → validarPaciente() para revisar nombre y teléfono
//   - citasVM (src/viewmodels/useCitasViewModel.js, llega desde App.js → FormPacienteView)
//       → buscarPaciente, pacientes, agregarPaciente, editarPaciente y citasDePaciente
// LO USA:
//   - src/views/FormPacienteView.js
// Si recibe pacienteId es porque se está EDITANDO; si es null es un paciente NUEVO.
// =====================================================================

import { useState } from 'react';
import { validarPaciente } from '../models/Paciente';

export default function useFormPacienteViewModel(citasVM, pacienteId) {
  // Si se edita, se toma el paciente original para llenar el formulario
  const original = pacienteId ? citasVM.buscarPaciente(pacienteId) : null;
  const editando = Boolean(original); // true si encontró el registro a editar

  const [nombre, setNombre] = useState(editando ? original.nombre : '');
  const [telefono, setTelefono] = useState(editando ? original.telefono : '');
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false);             // diálogo "¡Listo!"
  const [verEliminar, setVerEliminar] = useState(false); // diálogo "¿Eliminar?"

  function cambiarNombre(texto) {
    setNombre(texto);
    setError('');
  }

  // Solo deja escribir números y máximo 10
  function cambiarTelefono(texto) {
    setTelefono(texto.replace(/[^0-9]/g, '').slice(0, 10));
    setError('');
  }

  // Valida (→ src/models/Paciente.js) y envía los datos a useCitasViewModel.js,
  // que los guarda en la BD (src/models/database.js)
  function guardar() {
    const mensaje = validarPaciente(nombre, telefono, citasVM.pacientes, editando ? original.id : null);
    if (mensaje !== '') return setError(mensaje);

    const datos = { nombre: nombre.trim(), telefono };
    if (editando) citasVM.editarPaciente(original.id, datos);
    else citasVM.agregarPaciente(datos);

    setListo(true);
  }

  // Cuántas citas se borrarían junto con el paciente (se muestra en el diálogo)
  const numCitas = editando ? citasVM.citasDePaciente(original.id) : 0;

  return {
    editando, nombre, cambiarNombre, telefono, cambiarTelefono,
    error, listo, guardar, verEliminar, setVerEliminar, numCitas,
  };
}
