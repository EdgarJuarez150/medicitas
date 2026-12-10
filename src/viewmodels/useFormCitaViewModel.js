import { useState } from 'react';
import { hoy, sumarDias } from '../models/Cita';
import { validarPaciente } from '../models/Paciente';

export default function useFormCitaViewModel(citasVM, citaId) {
  const original = citaId ? citasVM.buscarCita(citaId) : null;
  const editando = original ? true : false;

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

  let sugerencias = [];
  if (busqueda !== '') {
    sugerencias = citasVM.pacientes.filter((p) =>
      p.nombre.toLowerCase().includes(busqueda.toLowerCase())
    );
  }

  function elegirPaciente(p) {
    setPacienteId(p.id);
    setBusqueda('');
    setError('');
  }

  function quitarPaciente() {
    setPacienteId(null);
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
    if (mensaje !== '') {
      setErrorPaciente(mensaje);
      return;
    }
    const nuevo = citasVM.agregarPaciente({ nombre: nuevoNombre.trim(), telefono: nuevoTelefono });
    setPacienteId(nuevo.id);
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

  function estaOcupado(h) {
    return citasVM.horarioOcupado(fecha, h, editando ? original.id : null);
  }

  function guardar() {
    if (paciente === null) {
      setError('Selecciona un paciente.');
      return;
    }
    if (hora === null) {
      setError('Selecciona un horario.');
      return;
    }

    const datos = {
      pacienteId: pacienteId,
      fecha: fecha,
      hora: hora,
      motivo: motivo === '' ? 'Consulta general' : motivo,
    };

    if (editando) {
      citasVM.editarCita(original.id, datos);
    } else {
      citasVM.agregarCita(datos);
    }
    setListo(true);
  }

  return {
    editando,
    paciente, busqueda, setBusqueda, sugerencias, elegirPaciente, quitarPaciente,
    verNuevoPaciente, setVerNuevoPaciente, abrirNuevoPaciente,
    nuevoNombre, setNuevoNombre, nuevoTelefono, cambiarNuevoTelefono, errorPaciente, registrarPaciente,
    fecha, puedeRetroceder, cambiarFecha,
    hora, elegirHora, estaOcupado,
    motivo, setMotivo,
    error, listo,
    guardar,
  };
}
