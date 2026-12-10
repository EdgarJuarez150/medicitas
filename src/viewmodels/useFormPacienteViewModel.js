// =====================================================================
// ARCHIVO: src/viewmodels/useFormPacienteViewModel.js
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: lógica del formulario "Nuevo paciente" / "Editar paciente",
//           su historial de citas y la eliminación.
// USA:
//   - src/models/Paciente.js → validarPaciente() para revisar nombre y teléfono
//   - src/models/Cita.js     → hoy() para separar citas próximas y anteriores
//   - citasVM (src/viewmodels/useCitasViewModel.js, llega desde App.js → FormPacienteView)
//       → buscarPaciente, pacientes, agregarPaciente, editarPaciente,
//         eliminarPaciente y citasDePaciente
// LO USA:
//   - src/views/FormPacienteView.js
// Si recibe pacienteId es porque se está EDITANDO; si es null es un paciente NUEVO.
// =====================================================================

import { useState } from 'react';
import { validarPaciente } from '../models/Paciente';
import { hoy } from '../models/Cita';

export default function useFormPacienteViewModel(citasVM, pacienteId) {
  // Si se edita, se toma el paciente original para llenar el formulario
  const original = pacienteId ? citasVM.buscarPaciente(pacienteId) : null;
  const editando = Boolean(original); // true si encontró al paciente a editar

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

  // Valida (→ src/models/Paciente.js) y envía los datos a useCitasViewModel.js → BD.
  // Si la BD los rechaza (restricción UNIQUE o CHECK), muestra su mensaje.
  function guardar() {
    const mensaje = validarPaciente(nombre, telefono, citasVM.pacientes, editando ? original.id : null);
    if (mensaje !== '') return setError(mensaje);

    const datos = { nombre: nombre.trim(), telefono };
    const errorBD = editando ? citasVM.editarPaciente(original.id, datos) : citasVM.agregarPaciente(datos).error;
    if (errorBD !== '') return setError(errorBD);

    setListo(true);
  }

  // Elimina al paciente (→ useCitasViewModel.js → BD). Regresa true si se pudo.
  function eliminar() {
    const errorBD = citasVM.eliminarPaciente(original.id);
    setVerEliminar(false);
    if (errorBD !== '') {
      setError(errorBD);
      return false;
    }
    return true;
  }

  // HISTORIAL: citas del paciente separadas en próximas (de hoy en adelante, de la más
  // cercana a la más lejana) y anteriores (de la más reciente a la más vieja)
  const citas = editando ? citasVM.citasDePaciente(original.id) : [];
  const clave = (c) => c.fecha + ' ' + c.hora; // '2026-12-08 09:00' se ordena bien como texto
  const proximas = citas.filter((c) => c.fecha >= hoy()).sort((a, b) => clave(a).localeCompare(clave(b)));
  const anteriores = citas.filter((c) => c.fecha < hoy()).sort((a, b) => clave(b).localeCompare(clave(a)));

  return {
    editando, nombre, cambiarNombre, telefono, cambiarTelefono,
    error, listo, guardar, verEliminar, setVerEliminar, eliminar,
    numCitas: citas.length, proximas, anteriores,
  };
}
