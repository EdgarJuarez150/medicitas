import { useState } from 'react';
import {
  leerCitas, insertarCita, actualizarCita, borrarCita,
  leerPacientes, insertarPaciente, actualizarPaciente, borrarPaciente,
} from '../models/database';

// VIEWMODEL: guarda las citas y los pacientes, y todas sus operaciones (CRUD)
// Se crea en App.js para que todas las pantallas usen los mismos datos
// Cada cambio se hace en la pantalla (useState) y también en la base de datos SQL
export default function useCitasViewModel() {
  // Al abrir la app se cargan los datos desde la base de datos
  const [citas, setCitas] = useState(() => leerCitas());
  const [pacientes, setPacientes] = useState(() => leerPacientes());

  // ---------- CITAS ----------

  // Create: agrega una cita nueva (siempre empieza como pendiente)
  function agregarCita(datos) {
    const nueva = { ...datos, id: Date.now(), estado: 'pendiente' };
    insertarCita(nueva);
    setCitas([...citas, nueva]);
  }

  // Update: cambia los datos de una cita
  function editarCita(id, datos) {
    const editada = { ...buscarCita(id), ...datos };
    actualizarCita(editada);
    setCitas(citas.map((c) => (c.id === id ? editada : c)));
  }

  // Update: cambia entre pendiente y confirmada
  function cambiarEstado(id) {
    const cita = buscarCita(id);
    editarCita(id, { estado: cita.estado === 'confirmada' ? 'pendiente' : 'confirmada' });
  }

  // Delete: cancela (borra) una cita y su horario queda libre
  function eliminarCita(id) {
    borrarCita(id);
    setCitas(citas.filter((c) => c.id !== id));
  }

  // Read: busca una cita por su id
  function buscarCita(id) {
    return citas.find((c) => c.id === id);
  }

  // Revisa si ya hay una cita en esa fecha y hora
  // idIgnorar sirve para que al editar no cuente la misma cita
  function horarioOcupado(fecha, hora, idIgnorar) {
    return citas.some((c) => c.fecha === fecha && c.hora === hora && c.id !== idIgnorar);
  }

  // ---------- PACIENTES ----------

  // Create: agrega un paciente y lo regresa (para poder seleccionarlo)
  function agregarPaciente(datos) {
    const nuevo = { ...datos, id: Date.now() };
    insertarPaciente(nuevo);
    setPacientes([...pacientes, nuevo]);
    return nuevo;
  }

  // Update: cambia los datos de un paciente
  function editarPaciente(id, datos) {
    const editado = { ...buscarPaciente(id), ...datos };
    actualizarPaciente(editado);
    setPacientes(pacientes.map((p) => (p.id === id ? editado : p)));
  }

  // Delete: borra al paciente y también sus citas
  function eliminarPaciente(id) {
    borrarPaciente(id);
    setPacientes(pacientes.filter((p) => p.id !== id));
    setCitas(citas.filter((c) => c.pacienteId !== id));
  }

  // Read: busca un paciente por su id
  function buscarPaciente(id) {
    return pacientes.find((p) => p.id === id);
  }

  // Cuántas citas tiene un paciente
  function citasDePaciente(id) {
    return citas.filter((c) => c.pacienteId === id).length;
  }

  return {
    citas, agregarCita, editarCita, cambiarEstado, eliminarCita, buscarCita, horarioOcupado,
    pacientes, agregarPaciente, editarPaciente, eliminarPaciente, buscarPaciente, citasDePaciente,
  };
}
