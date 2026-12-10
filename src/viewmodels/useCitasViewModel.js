// =====================================================================
// ARCHIVO: src/viewmodels/useCitasViewModel.js
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: guarda las citas y los pacientes que se ven en pantalla y
//           tiene todas sus operaciones (crear, leer, editar y borrar = CRUD).
//           Cada cambio se hace en la pantalla (useState) y en la base de datos.
// USA:
//   - src/models/database.js → todas las funciones de leer/insertar/actualizar/borrar
// LO USA:
//   - App.js lo crea UNA sola vez ("citasVM") y lo pasa por props a las pantallas:
//     InicioView, DetalleView, FormCitaView, PacientesView, FormPacienteView y BaseDatosView.
//   - src/viewmodels/useFormCitaViewModel.js y useFormPacienteViewModel.js lo reciben
//     para guardar lo que se captura en los formularios.
// =====================================================================

import { useState } from 'react';
import {
  leerCitas, insertarCita, actualizarCita, borrarCita,
  leerPacientes, insertarPaciente, actualizarPaciente, borrarPaciente,
} from '../models/database';

export default function useCitasViewModel() {
  // Al abrir la app se cargan los datos desde la base de datos (src/models/database.js)
  const [citas, setCitas] = useState(() => leerCitas());
  const [pacientes, setPacientes] = useState(() => leerPacientes());

  // ---------------- CITAS ----------------

  // CREATE: nueva cita (siempre empieza como pendiente).
  // ← La llama src/viewmodels/useFormCitaViewModel.js (guardar)
  function agregarCita(datos) {
    const nueva = { ...datos, id: Date.now(), estado: 'pendiente' }; // Date.now() da un id único
    insertarCita(nueva);           // → guarda en la BD
    setCitas([...citas, nueva]);   // → actualiza la pantalla
  }

  // UPDATE: cambia los datos de una cita.
  // ← La llaman useFormCitaViewModel.js (guardar al editar) y cambiarEstado()
  function editarCita(id, datos) {
    const editada = { ...buscarCita(id), ...datos };
    actualizarCita(editada);
    setCitas(citas.map((c) => (c.id === id ? editada : c)));
  }

  // UPDATE: cambia entre pendiente y confirmada.
  // ← La llama src/views/DetalleView.js (botón Confirmar / Marcar como pendiente)
  function cambiarEstado(id) {
    const cita = buscarCita(id);
    editarCita(id, { estado: cita.estado === 'confirmada' ? 'pendiente' : 'confirmada' });
  }

  // DELETE: cancela (borra) una cita y su horario queda libre.
  // ← La llama App.js (cancelarCita) cuando se confirma en DetalleView
  function eliminarCita(id) {
    borrarCita(id);
    setCitas(citas.filter((c) => c.id !== id));
  }

  // READ: busca una cita por su id
  function buscarCita(id) {
    return citas.find((c) => c.id === id);
  }

  // ¿Ya hay una cita en esa fecha y hora? (para bloquear horarios en FormCitaView)
  // idIgnorar: al editar, que no cuente la misma cita que se está editando
  function horarioOcupado(fecha, hora, idIgnorar) {
    return citas.some((c) => c.fecha === fecha && c.hora === hora && c.id !== idIgnorar);
  }

  // ---------------- PACIENTES ----------------

  // CREATE: nuevo paciente. Lo regresa para que el formulario de cita lo pueda seleccionar.
  // ← La llaman useFormPacienteViewModel.js y useFormCitaViewModel.js (registrarPaciente)
  function agregarPaciente(datos) {
    const nuevo = { ...datos, id: Date.now() };
    insertarPaciente(nuevo);
    setPacientes([...pacientes, nuevo]);
    return nuevo;
  }

  // UPDATE: cambia los datos de un paciente. ← useFormPacienteViewModel.js
  function editarPaciente(id, datos) {
    const editado = { ...buscarPaciente(id), ...datos };
    actualizarPaciente(editado);
    setPacientes(pacientes.map((p) => (p.id === id ? editado : p)));
  }

  // DELETE: borra al paciente y también sus citas. ← App.js (eliminarPaciente)
  function eliminarPaciente(id) {
    borrarPaciente(id);
    setPacientes(pacientes.filter((p) => p.id !== id));
    setCitas(citas.filter((c) => c.pacienteId !== id));
  }

  // READ: busca un paciente por su id
  function buscarPaciente(id) {
    return pacientes.find((p) => p.id === id);
  }

  // Cuántas citas tiene un paciente (se muestra antes de eliminarlo)
  function citasDePaciente(id) {
    return citas.filter((c) => c.pacienteId === id).length;
  }

  // Vuelve a leer todo de la BD. ← La llama useBaseDatosViewModel.js después de
  // ejecutar un comando SQL a mano, para que las pantallas muestren los cambios.
  function recargar() {
    setCitas(leerCitas());
    setPacientes(leerPacientes());
  }

  return {
    citas, agregarCita, editarCita, cambiarEstado, eliminarCita, buscarCita, horarioOcupado,
    pacientes, agregarPaciente, editarPaciente, eliminarPaciente, buscarPaciente, citasDePaciente,
    recargar,
  };
}
