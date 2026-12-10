import { useState } from 'react';
import { citasIniciales } from '../models/Cita';
import { pacientesIniciales } from '../models/Paciente';

// VIEWMODEL: guarda las citas y los pacientes, y todas sus operaciones (CRUD)
// Se crea en App.js para que todas las pantallas usen los mismos datos
export default function useCitasViewModel() {
  const [citas, setCitas] = useState(citasIniciales);
  const [pacientes, setPacientes] = useState(pacientesIniciales);

  // ---------- CITAS ----------

  // Create: agrega una cita nueva (siempre empieza como pendiente)
  function agregarCita(datos) {
    const nueva = { ...datos, id: Date.now(), estado: 'pendiente' };
    setCitas([...citas, nueva]);
  }

  // Update: cambia los datos de una cita
  function editarCita(id, datos) {
    setCitas(citas.map((c) => (c.id === id ? { ...c, ...datos } : c)));
  }

  // Update: cambia entre pendiente y confirmada
  function cambiarEstado(id) {
    const cita = buscarCita(id);
    editarCita(id, { estado: cita.estado === 'confirmada' ? 'pendiente' : 'confirmada' });
  }

  // Delete: cancela (borra) una cita y su horario queda libre
  function eliminarCita(id) {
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
    setPacientes([...pacientes, nuevo]);
    return nuevo;
  }

  // Update: cambia los datos de un paciente
  function editarPaciente(id, datos) {
    setPacientes(pacientes.map((p) => (p.id === id ? { ...p, ...datos } : p)));
  }

  // Delete: borra al paciente y tambien sus citas
  function eliminarPaciente(id) {
    setPacientes(pacientes.filter((p) => p.id !== id));
    setCitas(citas.filter((c) => c.pacienteId !== id));
  }

  // Read: busca un paciente por su id
  function buscarPaciente(id) {
    return pacientes.find((p) => p.id === id);
  }

  // Cuantas citas tiene un paciente
  function citasDePaciente(id) {
    return citas.filter((c) => c.pacienteId === id).length;
  }

  return {
    citas, agregarCita, editarCita, cambiarEstado, eliminarCita, buscarCita, horarioOcupado,
    pacientes, agregarPaciente, editarPaciente, eliminarPaciente, buscarPaciente, citasDePaciente,
  };
}
