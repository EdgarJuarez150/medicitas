import { useState } from 'react';
import { citasIniciales, pacientes } from '../models/Cita';

export default function useCitasViewModel() {
  const [citas] = useState(citasIniciales);

  function buscarPaciente(id) {
    return pacientes.find((p) => p.id === id);
  }

  return { citas, buscarPaciente };
}
