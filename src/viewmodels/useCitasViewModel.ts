import { useState } from 'react';
import {
  leerCitas, insertarCita, actualizarCita, borrarCita,
  leerPacientes, insertarPaciente, actualizarPaciente, borrarPaciente, traducirError,
} from '../models/database';
import { programarRecordatorio, cancelarRecordatorio } from '../models/Notificaciones';
import { Cita, Estado } from '../models/Cita';
import { Paciente } from '../models/Paciente';

export type DatosCita = Omit<Cita, 'id' | 'estado'>;
export type DatosPaciente = Omit<Paciente, 'id'>;

export default function useCitasViewModel() {
  const [citas, setCitas] = useState<Cita[]>(() => leerCitas());
  const [pacientes, setPacientes] = useState<Paciente[]>(() => leerPacientes());

  function agregarCita(datos: DatosCita): string {
    const nueva: Cita = { ...datos, id: Date.now(), estado: 'pendiente' };
    try {
      insertarCita(nueva);
    } catch (e) {
      return traducirError(e);
    }
    setCitas([...citas, nueva]);
    return '';
  }

  function editarCita(id: number, datos: Partial<Cita>): string {
    const actual = buscarCita(id);
    if (!actual) return 'La cita ya no existe.';
    const editada: Cita = { ...actual, ...datos };
    try {
      actualizarCita(editada);
    } catch (e) {
      return traducirError(e);
    }
    setCitas(citas.map((c) => (c.id === id ? editada : c)));
    if (editada.estado === 'confirmada') programarRecordatorio(editada, buscarPaciente(editada.pacienteId));
    return '';
  }

  async function cambiarEstado(id: number, estado: Estado): Promise<string> {
    const actual = buscarCita(id);
    if (!actual) return 'La cita ya no existe.';
    const cita: Cita = { ...actual, estado };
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

  function eliminarCita(id: number): string {
    try {
      borrarCita(id);
    } catch (e) {
      return traducirError(e);
    }
    cancelarRecordatorio(id);
    setCitas(citas.filter((c) => c.id !== id));
    return '';
  }

  function buscarCita(id: number | null): Cita | undefined {
    return citas.find((c) => c.id === id);
  }

  function horarioOcupado(fecha: string, hora: string, idIgnorar: number | null): boolean {
    return citas.some((c) => c.fecha === fecha && c.hora === hora && c.id !== idIgnorar);
  }

  function agregarPaciente(datos: DatosPaciente): { error: string; paciente: Paciente | null } {
    const nuevo: Paciente = { ...datos, id: Date.now() };
    try {
      insertarPaciente(nuevo);
    } catch (e) {
      return { error: traducirError(e), paciente: null };
    }
    setPacientes([...pacientes, nuevo]);
    return { error: '', paciente: nuevo };
  }

  function editarPaciente(id: number, datos: DatosPaciente): string {
    const actual = buscarPaciente(id);
    if (!actual) return 'El paciente ya no existe.';
    const editado: Paciente = { ...actual, ...datos };
    try {
      actualizarPaciente(editado);
    } catch (e) {
      return traducirError(e);
    }
    setPacientes(pacientes.map((p) => (p.id === id ? editado : p)));
    return '';
  }

  function eliminarPaciente(id: number): string {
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

  function buscarPaciente(id: number | null): Paciente | undefined {
    return pacientes.find((p) => p.id === id);
  }

  function citasDePaciente(id: number): Cita[] {
    return citas.filter((c) => c.pacienteId === id);
  }

  return {
    citas, agregarCita, editarCita, cambiarEstado, eliminarCita, buscarCita, horarioOcupado,
    pacientes, agregarPaciente, editarPaciente, eliminarPaciente, buscarPaciente, citasDePaciente,
  };
}

export type CitasVM = ReturnType<typeof useCitasViewModel>;
