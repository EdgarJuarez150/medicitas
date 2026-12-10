// =====================================================================
// ARCHIVO: src/viewmodels/useFormCitaViewModel.ts
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: lógica del formulario "Nueva cita" / "Editar cita":
//           buscar paciente, registrar paciente nuevo, elegir fecha y hora, guardar.
// USA:
//   - src/models/Cita.ts     → hoy(), sumarDias() y horaActual()
//   - src/models/Paciente.ts → validarPaciente() y el tipo Paciente
//   - citasVM (src/viewmodels/useCitasViewModel.ts, llega desde App.tsx → FormCitaView)
//       → buscarCita, buscarPaciente, pacientes, horarioOcupado, agregarCita,
//         editarCita y agregarPaciente
// LO USA:
//   - src/views/FormCitaView.tsx
// Si recibe citaId es porque se está EDITANDO; si es null es una cita NUEVA.
// =====================================================================

import { useState } from 'react';
import { hoy, sumarDias, horaActual } from '../models/Cita';
import { validarPaciente, Paciente } from '../models/Paciente';
import { CitasVM } from './useCitasViewModel';

export default function useFormCitaViewModel(citasVM: CitasVM, citaId: number | null) {
  // Si se edita, se toma la cita original para llenar el formulario con sus datos.
  // "?." y "??" : si no hay cita original, se usa el valor de la derecha.
  const original = citaId ? citasVM.buscarCita(citaId) : undefined;
  const editando = original !== undefined;

  // Datos del formulario
  const [pacienteId, setPacienteId] = useState<number | null>(original?.pacienteId ?? null);
  const [busqueda, setBusqueda] = useState('');
  const [fecha, setFecha] = useState(original?.fecha ?? hoy());
  const [hora, setHora] = useState<string | null>(original?.hora ?? null);
  const [motivo, setMotivo] = useState(original?.motivo ?? '');
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false); // muestra el diálogo "¡Listo!"

  // Diálogo "Nuevo paciente" (registrar sin salir del formulario)
  const [verNuevoPaciente, setVerNuevoPaciente] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoTelefono, setNuevoTelefono] = useState('');
  const [errorPaciente, setErrorPaciente] = useState('');

  // Paciente elegido (null si no hay o si se acaba de registrar y aún no está en la lista)
  const paciente: Paciente | null = citasVM.buscarPaciente(pacienteId) ?? null;

  // Pacientes cuyo nombre contiene lo que se escribió en el buscador
  const sugerencias = busqueda === ''
    ? []
    : citasVM.pacientes.filter((p) => p.nombre.toLowerCase().includes(busqueda.toLowerCase()));

  // ---------------- PACIENTE ----------------

  function elegirPaciente(p: Paciente): void {
    setPacienteId(p.id);
    setBusqueda('');
    setError('');
  }

  // Abre el diálogo con el nombre que se estaba buscando ya escrito
  function abrirNuevoPaciente(): void {
    setNuevoNombre(busqueda);
    setNuevoTelefono('');
    setErrorPaciente('');
    setVerNuevoPaciente(true);
  }

  // Solo deja escribir números y máximo 10
  function cambiarNuevoTelefono(texto: string): void {
    setNuevoTelefono(texto.replace(/[^0-9]/g, '').slice(0, 10));
  }

  // Valida (→ src/models/Paciente.ts), guarda (→ useCitasViewModel.ts → BD)
  // y deja al paciente nuevo seleccionado en la cita
  function registrarPaciente(): void {
    const mensaje = validarPaciente(nuevoNombre, nuevoTelefono, citasVM.pacientes, null);
    if (mensaje !== '') return setErrorPaciente(mensaje);

    const resultado = citasVM.agregarPaciente({ nombre: nuevoNombre.trim(), telefono: nuevoTelefono });
    if (resultado.paciente === null) return setErrorPaciente(resultado.error); // la BD lo rechazó

    setPacienteId(resultado.paciente.id);
    setBusqueda('');
    setVerNuevoPaciente(false);
  }

  // ---------------- FECHA Y HORA ----------------

  // No se puede ir a días pasados (las fechas en texto se comparan como palabras)
  const puedeRetroceder = fecha > hoy();

  function cambiarFecha(dias: number): void {
    setFecha(sumarDias(fecha, dias));
    setHora(null); // al cambiar de día hay que volver a elegir hora
  }

  function elegirHora(h: string): void {
    setHora(h);
    setError('');
  }

  // REGLA: si la fecha es hoy, las horas que ya pasaron no se pueden elegir
  function yaPaso(h: string): boolean {
    return fecha === hoy() && h <= horaActual();
  }

  // Un horario no se puede elegir si ya pasó o si otra cita lo ocupa (→ useCitasViewModel.ts)
  function noDisponible(h: string): boolean {
    return yaPaso(h) || citasVM.horarioOcupado(fecha, h, original?.id ?? null);
  }

  // ---------------- GUARDAR ----------------

  // Revisa paciente y hora, y envía los datos a useCitasViewModel.ts, que los guarda en la BD.
  // Si la BD los rechaza (por ejemplo, el horario se ocupó), muestra su mensaje.
  function guardar(): void {
    if (paciente === null) return setError('Selecciona un paciente.');
    if (hora === null) return setError('Selecciona un horario.');
    if (yaPaso(hora)) return setError('Ese horario ya pasó. Elige otro.');

    const datos = { pacienteId: paciente.id, fecha, hora, motivo: motivo.trim() === '' ? 'Consulta general' : motivo.trim() };
    const mensaje = original ? citasVM.editarCita(original.id, datos) : citasVM.agregarCita(datos);

    if (mensaje !== '') return setError(mensaje);
    setListo(true);
  }

  return {
    editando,
    paciente, busqueda, setBusqueda, sugerencias, elegirPaciente, quitarPaciente: () => setPacienteId(null),
    verNuevoPaciente, setVerNuevoPaciente, abrirNuevoPaciente,
    nuevoNombre, setNuevoNombre, nuevoTelefono, cambiarNuevoTelefono, errorPaciente, registrarPaciente,
    fecha, puedeRetroceder, cambiarFecha,
    hora, elegirHora, noDisponible,
    motivo, setMotivo,
    error, listo, guardar,
  };
}
