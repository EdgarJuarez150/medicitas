import { useState } from 'react';
import {
  leerCitas, insertarCita, actualizarCita, borrarCita,
  leerPacientes, insertarPaciente, actualizarPaciente, borrarPaciente,
} from '../models/database';

export default function useCitasViewModel() {
  const [citas, setCitas] = useState(() => leerCitas());
  const [pacientes, setPacientes] = useState(() => leerPacientes());

  function agregarCita(datos) {
    const nueva = { ...datos, id: Date.now(), estado: 'pendiente' };
    insertarCita(nueva);
    setCitas([...citas, nueva]);
  }

  function editarCita(id, datos) {
    const editada = { ...buscarCita(id), ...datos };
    actualizarCita(editada);
    setCitas(citas.map((c) => (c.id === id ? editada : c)));
  }

  function cambiarEstado(id) {
    const cita = buscarCita(id);
    editarCita(id, { estado: cita.estado === 'confirmada' ? 'pendiente' : 'confirmada' });
  }

  function eliminarCita(id) {
    borrarCita(id);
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
    insertarPaciente(nuevo);
    setPacientes([...pacientes, nuevo]);
    return nuevo;
  }

  function editarPaciente(id, datos) {
    const editado = { ...buscarPaciente(id), ...datos };
    actualizarPaciente(editado);
    setPacientes(pacientes.map((p) => (p.id === id ? editado : p)));
  }

  function eliminarPaciente(id) {
    borrarPaciente(id);
    setPacientes(pacientes.filter((p) => p.id !== id));
    setCitas(citas.filter((c) => c.pacienteId !== id));
  }

  function buscarPaciente(id) {
    return pacientes.find((p) => p.id === id);
  }

  function citasDePaciente(id) {
    return citas.filter((c) => c.pacienteId === id).length;
  }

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
