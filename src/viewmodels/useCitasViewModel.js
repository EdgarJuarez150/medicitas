import { useState } from 'react';
import { citasIniciales, pacientes } from '../models/Cita';

export default function useCitasViewModel() {
  const [citas, setCitas] = useState(citasIniciales);

  function agregarCita(datos) {
    const nueva = { ...datos, id: Date.now(), estado: 'pendiente' };
    setCitas([...citas, nueva]);
  }

  function editarCita(id, datos) {
    setCitas(citas.map((c) => (c.id === id ? { ...c, ...datos } : c)));
  }

  function buscarCita(id) {
    return citas.find((c) => c.id === id);
  }

  function buscarPaciente(id) {
    return pacientes.find((p) => p.id === id);
  }

  function horarioOcupado(fecha, hora, idIgnorar) {
    return citas.some((c) => c.fecha === fecha && c.hora === hora && c.id !== idIgnorar);
  }

  return { citas, pacientes, agregarCita, editarCita, buscarCita, buscarPaciente, horarioOcupado };
}
