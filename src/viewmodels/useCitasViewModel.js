// =====================================================================
// ARCHIVO: src/viewmodels/useCitasViewModel.js
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: guarda las citas y los pacientes que se ven en pantalla y
//           tiene todas sus operaciones (crear, leer, editar y borrar = CRUD).
//           Cada cambio se guarda primero en la BD; si la BD lo rechaza
//           (por una restricción) regresa el mensaje de error y NO cambia la pantalla.
// USA:
//   - src/models/database.js       → leer/insertar/actualizar/borrar y traducirError()
//   - src/models/Notificaciones.js → programar o cancelar el recordatorio de una cita
// LO USA:
//   - App.js lo crea UNA sola vez ("citasVM") y lo pasa por props a las pantallas.
//   - Los ViewModels de formularios e inicio lo reciben para leer y guardar datos.
// REGLA: las funciones que cambian datos regresan '' si todo salió bien,
//        o el texto del error para mostrarlo en pantalla.
// =====================================================================

import { useState } from 'react';
import {
  leerCitas, insertarCita, actualizarCita, borrarCita,
  leerPacientes, insertarPaciente, actualizarPaciente, borrarPaciente, traducirError,
} from '../models/database';
import { programarRecordatorio, cancelarRecordatorio } from '../models/Notificaciones';

export default function useCitasViewModel() {
  // Al abrir la app se cargan los datos desde la base de datos (src/models/database.js)
  const [citas, setCitas] = useState(() => leerCitas());
  const [pacientes, setPacientes] = useState(() => leerPacientes());

  // ---------------- CITAS ----------------

  // CREATE: nueva cita (siempre empieza como pendiente).
  // ← La llama src/viewmodels/useFormCitaViewModel.js (guardar)
  function agregarCita(datos) {
    const nueva = { ...datos, id: Date.now(), estado: 'pendiente' }; // Date.now() da un id único
    try {
      insertarCita(nueva);          // → guarda en la BD (puede fallar por UNIQUE fecha+hora)
    } catch (e) {
      return traducirError(e);
    }
    setCitas([...citas, nueva]);    // → solo si se guardó, actualiza la pantalla
    return '';
  }

  // UPDATE: cambia los datos de una cita.
  // ← La llama useFormCitaViewModel.js (guardar al editar)
  function editarCita(id, datos) {
    const editada = { ...buscarCita(id), ...datos };
    try {
      actualizarCita(editada);
    } catch (e) {
      return traducirError(e);
    }
    setCitas(citas.map((c) => (c.id === id ? editada : c)));
    // Si estaba confirmada y cambió la fecha u hora, se reprograma su recordatorio
    if (editada.estado === 'confirmada') programarRecordatorio(editada, buscarPaciente(editada.pacienteId));
    return '';
  }

  // UPDATE: cambia el estado (pendiente, confirmada, atendida o no_asistio).
  // Al confirmar programa el recordatorio; con cualquier otro estado lo cancela.
  // Es async porque pedir permiso y programar la notificación toma un momento.
  // ← La llama src/views/DetalleView.js (botones de estado)
  async function cambiarEstado(id, estado) {
    const cita = { ...buscarCita(id), estado };
    try {
      actualizarCita(cita);
    } catch (e) {
      return traducirError(e);
    }
    setCitas(citas.map((c) => (c.id === id ? cita : c)));

    if (estado === 'confirmada') return programarRecordatorio(cita, buscarPaciente(cita.pacienteId));
    cancelarRecordatorio(id);
    return '';
  }

  // DELETE: cancela (borra) una cita, su horario queda libre y se quita su recordatorio.
  // ← La llama src/views/DetalleView.js (diálogo "¿Cancelar esta cita?")
  function eliminarCita(id) {
    try {
      borrarCita(id);
    } catch (e) {
      return traducirError(e);
    }
    cancelarRecordatorio(id);
    setCitas(citas.filter((c) => c.id !== id));
    return '';
  }

  // READ: busca una cita por su id
  function buscarCita(id) {
    return citas.find((c) => c.id === id);
  }

  // ¿Ya hay una cita en esa fecha y hora? (para pintar de gris los horarios en FormCitaView)
  // idIgnorar: al editar, que no cuente la misma cita que se está editando
  function horarioOcupado(fecha, hora, idIgnorar) {
    return citas.some((c) => c.fecha === fecha && c.hora === hora && c.id !== idIgnorar);
  }

  // ---------------- PACIENTES ----------------

  // CREATE: nuevo paciente. Regresa { error, paciente } para que el formulario de cita
  // pueda seleccionar al paciente recién creado.
  // ← La llaman useFormPacienteViewModel.js y useFormCitaViewModel.js (registrarPaciente)
  function agregarPaciente(datos) {
    const nuevo = { ...datos, id: Date.now() };
    try {
      insertarPaciente(nuevo);      // puede fallar por UNIQUE teléfono o CHECK
    } catch (e) {
      return { error: traducirError(e), paciente: null };
    }
    setPacientes([...pacientes, nuevo]);
    return { error: '', paciente: nuevo };
  }

  // UPDATE: cambia los datos de un paciente. ← useFormPacienteViewModel.js
  function editarPaciente(id, datos) {
    const editado = { ...buscarPaciente(id), ...datos };
    try {
      actualizarPaciente(editado);
    } catch (e) {
      return traducirError(e);
    }
    setPacientes(pacientes.map((p) => (p.id === id ? editado : p)));
    return '';
  }

  // DELETE: borra al paciente; la BD borra sus citas (ON DELETE CASCADE)
  // y aquí se quitan de la pantalla y se cancelan sus recordatorios.
  // ← La llama src/views/FormPacienteView.js (diálogo "¿Eliminar este paciente?")
  function eliminarPaciente(id) {
    try {
      borrarPaciente(id);
    } catch (e) {
      return traducirError(e);
    }
    citasDePaciente(id).forEach((c) => cancelarRecordatorio(c.id));
    setPacientes(pacientes.filter((p) => p.id !== id));
    setCitas(citas.filter((c) => c.pacienteId !== id));
    return '';
  }

  // READ: busca un paciente por su id
  function buscarPaciente(id) {
    return pacientes.find((p) => p.id === id);
  }

  // Todas las citas de un paciente (historial y aviso antes de eliminarlo)
  function citasDePaciente(id) {
    return citas.filter((c) => c.pacienteId === id);
  }

  return {
    citas, agregarCita, editarCita, cambiarEstado, eliminarCita, buscarCita, horarioOcupado,
    pacientes, agregarPaciente, editarPaciente, eliminarPaciente, buscarPaciente, citasDePaciente,
  };
}
