import { useState } from 'react';
import { hoy, sumarDias, horaActual } from '../models/Cita';
import { validarPaciente } from '../models/Paciente';

export default function useFormCitaViewModel(citasVM, citaId) {
  const original = citaId ? citasVM.buscarCita(citaId) : null;
  const editando = Boolean(original);

  const [pacienteId, setPacienteId] = useState(editando ? original.pacienteId : null);
  const [busqueda, setBusqueda] = useState('');
  const [fecha, setFecha] = useState(editando ? original.fecha : hoy());
  const [hora, setHora] = useState(editando ? original.hora : null);
  const [motivo, setMotivo] = useState(editando ? original.motivo : '');
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false);

  const [verNuevoPaciente, setVerNuevoPaciente] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoTelefono, setNuevoTelefono] = useState('');
  const [errorPaciente, setErrorPaciente] = useState('');

  const paciente = pacienteId ? citasVM.buscarPaciente(pacienteId) || null : null;

  const sugerencias = busqueda === ''
    ? []
    : citasVM.pacientes.filter((p) => p.nombre.toLowerCase().includes(busqueda.toLowerCase()));

  function elegirPaciente(p) {
    setPacienteId(p.id);
    setBusqueda('');
    setError('');
  }

  function abrirNuevoPaciente() {
    setNuevoNombre(busqueda);
    setNuevoTelefono('');
    setErrorPaciente('');
    setVerNuevoPaciente(true);
  }

  function cambiarNuevoTelefono(texto) {
    setNuevoTelefono(texto.replace(/[^0-9]/g, '').slice(0, 10));
  }

  function registrarPaciente() {
    const mensaje = validarPaciente(nuevoNombre, nuevoTelefono, citasVM.pacientes, null);
    if (mensaje !== '') return setErrorPaciente(mensaje);

    const resultado = citasVM.agregarPaciente({ nombre: nuevoNombre.trim(), telefono: nuevoTelefono });
    if (resultado.error !== '') return setErrorPaciente(resultado.error);

    setPacienteId(resultado.paciente.id);
    setBusqueda('');
    setVerNuevoPaciente(false);
  }

  const puedeRetroceder = fecha > hoy();

  function cambiarFecha(dias) {
    setFecha(sumarDias(fecha, dias));
    setHora(null);
  }

  function elegirHora(h) {
    setHora(h);
    setError('');
  }

  function yaPaso(h) {
    return fecha === hoy() && h <= horaActual();
  }

  function noDisponible(h) {
    return yaPaso(h) || citasVM.horarioOcupado(fecha, h, editando ? original.id : null);
  }

  function guardar() {
    if (paciente === null) return setError('Selecciona un paciente.');
    if (hora === null) return setError('Selecciona un horario.');
    if (yaPaso(hora)) return setError('Ese horario ya pasó. Elige otro.');

    const datos = { pacienteId, fecha, hora, motivo: motivo.trim() === '' ? 'Consulta general' : motivo.trim() };
    const mensaje = editando ? citasVM.editarCita(original.id, datos) : citasVM.agregarCita(datos);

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
