import { useState } from 'react';
import { citasIniciales, pacientes } from '../models/Cita';

// VIEWMODEL: guarda la lista de citas y las funciones para usarla
// Se crea en App.js para que todas las pantallas usen las mismas citas
export default function useCitasViewModel() {
  const [citas, setCitas] = useState(citasIniciales);

  // Create: agrega una cita nueva (siempre empieza como pendiente)
  function agregarCita(datos) {
    const nueva = { ...datos, id: Date.now(), estado: 'pendiente' };
    setCitas([...citas, nueva]);
  }

  // Update: cambia los datos de una cita
  function editarCita(id, datos) {
    setCitas(citas.map((c) => (c.id === id ? { ...c, ...datos } : c)));
  }

  // Read: busca una cita por su id
  function buscarCita(id) {
    return citas.find((c) => c.id === id);
  }

  function buscarPaciente(id) {
    return pacientes.find((p) => p.id === id);
  }

  // Revisa si ya hay una cita en esa fecha y hora
  // idIgnorar sirve para que al editar no cuente la misma cita
  function horarioOcupado(fecha, hora, idIgnorar) {
    return citas.some((c) => c.fecha === fecha && c.hora === hora && c.id !== idIgnorar);
  }

  return { citas, pacientes, agregarCita, editarCita, buscarCita, buscarPaciente, horarioOcupado };
}
