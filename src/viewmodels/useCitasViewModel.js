import { useState } from 'react';
import { citasIniciales, pacientes } from '../models/Cita';

// VIEWMODEL: guarda la lista de citas y las funciones para usarla
export default function useCitasViewModel() {
  const [citas] = useState(citasIniciales);

  // Busca un paciente por su id (para mostrar su nombre en la cita)
  function buscarPaciente(id) {
    return pacientes.find((p) => p.id === id);
  }

  return { citas, buscarPaciente };
}
