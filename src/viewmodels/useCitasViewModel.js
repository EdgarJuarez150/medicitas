import { useState } from 'react';
import {
  leerCitas, insertarCita, actualizarCita, borrarCita,
  leerPacientes, insertarPaciente, actualizarPaciente, borrarPaciente, traducirError,
} from '../models/database';
import { programarRecordatorio, cancelarRecordatorio } from '../models/Notificaciones';

export default function useCitasViewModel() {
  const [citas, setCitas] = useState(() => leerCitas());
  const [pacientes, setPacientes] = useState(() => leerPacientes());

  function agregarCita(datos) {
    const nueva = { ...datos, id: Date.now(), estado: 'pendiente' };
    try {
      insertarCita(nueva);
    } catch (e) {
      return traducirError(e);
    }
    setCitas([...citas, nueva]);
    return '';
  }

  function editarCita(id, datos) {
    const editada = { ...buscarCita(id), ...datos };
    try {
      actualizarCita(editada);
    } catch (e) {
      return traducirError(e);
    }
    setCitas(citas.map((c) => (c.id === id ? editada : c)));
    if (editada.estado === 'confirmada') programarRecordatorio(editada, buscarPaciente(editada.pacienteId));
    return '';
  }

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

  function buscarCita(id) {
    return citas.find((c) => c.id === id);
  }

  function horarioOcupado(fecha, hora, idIgnorar) {
    return citas.some((c) => c.fecha === fecha && c.hora === hora && c.id !== idIgnorar);
  }

  function agregarPaciente(datos) {
    const nuevo = { ...datos, id: Date.now() };
    try {
      insertarPaciente(nuevo);
    } catch (e) {
      return { error: traducirError(e), paciente: null };
    }
    setPacientes([...pacientes, nuevo]);
    return { error: '', paciente: nuevo };
  }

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

  function buscarPaciente(id) {
    return pacientes.find((p) => p.id === id);
  }

  function citasDePaciente(id) {
    return citas.filter((c) => c.pacienteId === id);
  }

  return {
    citas, agregarCita, editarCita, cambiarEstado, eliminarCita, buscarCita, horarioOcupado,
    pacientes, agregarPaciente, editarPaciente, eliminarPaciente, buscarPaciente, citasDePaciente,
  };
}
