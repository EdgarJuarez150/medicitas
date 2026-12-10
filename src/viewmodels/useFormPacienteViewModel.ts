// =====================================================================
// ARCHIVO: src/viewmodels/useFormPacienteViewModel.ts
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: lógica del formulario "Nuevo paciente" / "Editar paciente",
//           su historial de citas y la eliminación.
// USA:
//   - src/models/Paciente.ts → validarPaciente() para revisar nombre y teléfono
//   - src/models/Cita.ts     → hoy() y el tipo Cita
//   - citasVM (src/viewmodels/useCitasViewModel.ts, llega desde App.tsx → FormPacienteView)
//       → buscarPaciente, pacientes, agregarPaciente, editarPaciente,
//         eliminarPaciente y citasDePaciente
// LO USA:
//   - src/views/FormPacienteView.tsx
// Si recibe pacienteId es porque se está EDITANDO; si es null es un paciente NUEVO.
// =====================================================================

import { useState } from 'react';
import { validarPaciente } from '../models/Paciente';
import { hoy, Cita } from '../models/Cita';
import { CitasVM } from './useCitasViewModel';

export default function useFormPacienteViewModel(citasVM: CitasVM, pacienteId: number | null) {
  // Si se edita, se toma el paciente original para llenar el formulario
  const original = pacienteId ? citasVM.buscarPaciente(pacienteId) : undefined;
  const editando = original !== undefined;

  const [nombre, setNombre] = useState(original?.nombre ?? '');
  const [telefono, setTelefono] = useState(original?.telefono ?? '');
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false);             // diálogo "¡Listo!"
  const [verEliminar, setVerEliminar] = useState(false); // diálogo "¿Eliminar?"

  function cambiarNombre(texto: string): void {
    setNombre(texto);
    setError('');
  }

  // Solo deja escribir números y máximo 10
  function cambiarTelefono(texto: string): void {
    setTelefono(texto.replace(/[^0-9]/g, '').slice(0, 10));
    setError('');
  }

  // Valida (→ src/models/Paciente.ts) y envía los datos a useCitasViewModel.ts → BD.
  // Si la BD los rechaza (restricción UNIQUE o CHECK), muestra su mensaje.
  function guardar(): void {
    const mensaje = validarPaciente(nombre, telefono, citasVM.pacientes, original?.id ?? null);
    if (mensaje !== '') return setError(mensaje);

    const datos = { nombre: nombre.trim(), telefono };
    const errorBD = original ? citasVM.editarPaciente(original.id, datos) : citasVM.agregarPaciente(datos).error;
    if (errorBD !== '') return setError(errorBD);

    setListo(true);
  }

  // Elimina al paciente (→ useCitasViewModel.ts → BD). Regresa true si se pudo.
  function eliminar(): boolean {
    setVerEliminar(false);
    if (!original) return false;
    const errorBD = citasVM.eliminarPaciente(original.id);
    if (errorBD !== '') {
      setError(errorBD);
      return false;
    }
    return true;
  }

  // HISTORIAL: citas del paciente separadas en próximas (de hoy en adelante, de la más
  // cercana a la más lejana) y anteriores (de la más reciente a la más vieja)
  const citas: Cita[] = original ? citasVM.citasDePaciente(original.id) : [];
  const clave = (c: Cita): string => c.fecha + ' ' + c.hora; // '2026-12-08 09:00' se ordena bien como texto
  const proximas = citas.filter((c) => c.fecha >= hoy()).sort((a, b) => clave(a).localeCompare(clave(b)));
  const anteriores = citas.filter((c) => c.fecha < hoy()).sort((a, b) => clave(b).localeCompare(clave(a)));

  return {
    editando, nombre, cambiarNombre, telefono, cambiarTelefono,
    error, listo, guardar, verEliminar, setVerEliminar, eliminar,
    numCitas: citas.length, proximas, anteriores,
  };
}
