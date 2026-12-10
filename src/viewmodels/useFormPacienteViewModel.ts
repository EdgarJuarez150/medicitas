import { useState } from 'react';
import { validarPaciente } from '../models/Paciente';
import { hoy, Cita } from '../models/Cita';
import { CitasVM } from './useCitasViewModel';

export default function useFormPacienteViewModel(citasVM: CitasVM, pacienteId: number | null) {
  const original = pacienteId ? citasVM.buscarPaciente(pacienteId) : undefined;
  const editando = original !== undefined;

  const [nombre, setNombre] = useState(original?.nombre ?? '');
  const [telefono, setTelefono] = useState(original?.telefono ?? '');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [listo, setListo] = useState(false);
  const [verEliminar, setVerEliminar] = useState(false);

  const cambiarTelefono = (t: string) => { setTelefono(t.replace(/[^0-9]/g, '').slice(0, 10)); setError(''); };

  async function guardar(): Promise<void> {
    const mensaje = validarPaciente(nombre, telefono, citasVM.pacientes, original?.id ?? null);
    if (mensaje !== '') return setError(mensaje);
    const datos = { nombre: nombre.trim(), telefono };
    setGuardando(true);
    const errorBD = original ? await citasVM.editarPaciente(original.id, datos) : (await citasVM.agregarPaciente(datos)).error;
    setGuardando(false);
    if (errorBD !== '') return setError(errorBD);
    setListo(true);
  }

  async function eliminar(): Promise<boolean> {
    setVerEliminar(false);
    if (!original) return false;
    const errorBD = await citasVM.eliminarPaciente(original.id);
    setError(errorBD);
    return errorBD === '';
  }

  const citas: Cita[] = original ? citasVM.citasDePaciente(original.id) : [];
  const clave = (c: Cita) => c.fecha + ' ' + c.hora;
  const proximas = citas.filter((c) => c.fecha >= hoy()).sort((a, b) => clave(a).localeCompare(clave(b)));
  const anteriores = citas.filter((c) => c.fecha < hoy()).sort((a, b) => clave(b).localeCompare(clave(a)));

  return {
    editando,
    nombre, setNombre, telefono, cambiarTelefono,
    error, guardando, listo, guardar, verEliminar, setVerEliminar, eliminar,
    numCitas: citas.length, proximas, anteriores, nombreDoctor: (id: number) => citasVM.buscarDoctor(id)?.nombre ?? '',
  };
}
