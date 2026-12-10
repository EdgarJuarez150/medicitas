import { useState } from 'react';
import { citasIniciales } from '../models/Cita';
import { pacientesIniciales } from '../models/Paciente';

export default function useCitasViewModel() {
  const [citas, setCitas] = useState(citasIniciales);
  const [pacientes, setPacientes] = useState(pacientesIniciales);

  function agregarCita(datos) {
    const nueva = { ...datos, id: Date.now(), estado: 'pendiente' };
    setCitas([...citas, nueva]);
  }

  function editarCita(id, datos) {
    setCitas(citas.map((c) => (c.id === id ? { ...c, ...datos } : c)));
  }

  function cambiarEstado(id) {
    const cita = buscarCita(id);
    editarCita(id, { estado: cita.estado === 'confirmada' ? 'pendiente' : 'confirmada' });
  }

  function eliminarCita(id) {
    setCitas(citas.filter((c) => c.id !== id));
  }

  function buscarCita(id) {
    return citas.find((c) => c.id === id);
  }

  function horarioOcupado(fecha, hora, idIgnorar) {
    return citas.some((c) => c.fecha === fecha && c.hora === hora && c.id !== idIgnorar);
  }

  function agregarPaciente(datos) {
    const nuevo = { ...datos, id: Date.now() };
    setPacientes([...pacientes, nuevo]);
    return nuevo;
  }

  function editarPaciente(id, datos) {
    setPacientes(pacientes.map((p) => (p.id === id ? { ...p, ...datos } : p)));
  }

  function eliminarPaciente(id) {
    setPacientes(pacientes.filter((p) => p.id !== id));
    setCitas(citas.filter((c) => c.pacienteId !== id));
  }

  function buscarPaciente(id) {
    return pacientes.find((p) => p.id === id);
  }

  function citasDePaciente(id) {
    return citas.filter((c) => c.pacienteId === id).length;
  }

  return {
    citas, agregarCita, editarCita, cambiarEstado, eliminarCita, buscarCita, horarioOcupado,
    pacientes, agregarPaciente, editarPaciente, eliminarPaciente, buscarPaciente, citasDePaciente,
  };
}
