// =====================================================================
// ARCHIVO: src/viewmodels/useFormCitaViewModel.js
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: lógica del formulario "Nueva cita" / "Editar cita":
//           buscar paciente, registrar paciente nuevo, elegir fecha y hora, guardar.
// USA:
//   - src/models/Cita.js     → hoy() y sumarDias() para la fecha
//   - src/models/Paciente.js → validarPaciente() al registrar un paciente nuevo
//   - citasVM (src/viewmodels/useCitasViewModel.js, llega desde App.js → FormCitaView)
//       → buscarCita, buscarPaciente, pacientes, horarioOcupado, agregarCita,
//         editarCita y agregarPaciente
// LO USA:
//   - src/views/FormCitaView.js
// Si recibe citaId es porque se está EDITANDO; si es null es una cita NUEVA.
// =====================================================================

import { useState } from 'react';
import { hoy, sumarDias } from '../models/Cita';
import { validarPaciente } from '../models/Paciente';

export default function useFormCitaViewModel(citasVM, citaId) {
  // Si se edita, se toma la cita original para llenar el formulario con sus datos
  const original = citaId ? citasVM.buscarCita(citaId) : null;
  const editando = Boolean(original); // true si encontró el registro a editar

  // Datos del formulario
  const [pacienteId, setPacienteId] = useState(editando ? original.pacienteId : null);
  const [busqueda, setBusqueda] = useState('');
  const [fecha, setFecha] = useState(editando ? original.fecha : hoy());
  const [hora, setHora] = useState(editando ? original.hora : null);
  const [motivo, setMotivo] = useState(editando ? original.motivo : '');
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false); // muestra el diálogo "¡Listo!"

  // Diálogo "Nuevo paciente" (registrar sin salir del formulario)
  const [verNuevoPaciente, setVerNuevoPaciente] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoTelefono, setNuevoTelefono] = useState('');
  const [errorPaciente, setErrorPaciente] = useState('');

  // Paciente elegido (|| null por si se acaba de registrar y aún no está en la lista)
  const paciente = pacienteId ? citasVM.buscarPaciente(pacienteId) || null : null;

  // Pacientes cuyo nombre contiene lo que se escribió en el buscador
  const sugerencias = busqueda === ''
    ? []
    : citasVM.pacientes.filter((p) => p.nombre.toLowerCase().includes(busqueda.toLowerCase()));

  // ---------------- PACIENTE ----------------

  function elegirPaciente(p) {
    setPacienteId(p.id);
    setBusqueda('');
    setError('');
  }

  // Abre el diálogo con el nombre que se estaba buscando ya escrito
  function abrirNuevoPaciente() {
    setNuevoNombre(busqueda);
    setNuevoTelefono('');
    setErrorPaciente('');
    setVerNuevoPaciente(true);
  }

  // Solo deja escribir números y máximo 10
  function cambiarNuevoTelefono(texto) {
    setNuevoTelefono(texto.replace(/[^0-9]/g, '').slice(0, 10));
  }

  // Valida (→ src/models/Paciente.js), guarda (→ useCitasViewModel.js → BD)
  // y deja al paciente nuevo seleccionado en la cita
  function registrarPaciente() {
    const mensaje = validarPaciente(nuevoNombre, nuevoTelefono, citasVM.pacientes, null);
    if (mensaje !== '') {
      setErrorPaciente(mensaje);
      return;
    }
    const nuevo = citasVM.agregarPaciente({ nombre: nuevoNombre.trim(), telefono: nuevoTelefono });
    setPacienteId(nuevo.id);
    setBusqueda('');
    setVerNuevoPaciente(false);
  }

  // ---------------- FECHA Y HORA ----------------

  // No se puede ir a días pasados (las fechas en texto se comparan como palabras)
  const puedeRetroceder = fecha > hoy();

  function cambiarFecha(dias) {
    setFecha(sumarDias(fecha, dias));
    setHora(null); // al cambiar de día hay que volver a elegir hora
  }

  function elegirHora(h) {
    setHora(h);
    setError('');
  }

  // → Pregunta a useCitasViewModel.js si ese horario ya tiene cita
  function estaOcupado(h) {
    return citasVM.horarioOcupado(fecha, h, editando ? original.id : null);
  }

  // ---------------- GUARDAR ----------------

  // Revisa que haya paciente y hora, y envía los datos a useCitasViewModel.js,
  // que los guarda en la BD (src/models/database.js)
  function guardar() {
    if (paciente === null) return setError('Selecciona un paciente.');
    if (hora === null) return setError('Selecciona un horario.');

    const datos = { pacienteId, fecha, hora, motivo: motivo === '' ? 'Consulta general' : motivo };

    if (editando) citasVM.editarCita(original.id, datos);
    else citasVM.agregarCita(datos);

    setListo(true);
  }

  return {
    editando,
    paciente, busqueda, setBusqueda, sugerencias, elegirPaciente, quitarPaciente: () => setPacienteId(null),
    verNuevoPaciente, setVerNuevoPaciente, abrirNuevoPaciente,
    nuevoNombre, setNuevoNombre, nuevoTelefono, cambiarNuevoTelefono, errorPaciente, registrarPaciente,
    fecha, puedeRetroceder, cambiarFecha,
    hora, elegirHora, estaOcupado,
    motivo, setMotivo,
    error, listo, guardar,
  };
}
