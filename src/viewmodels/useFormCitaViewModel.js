import { useState } from 'react';
import { hoy, sumarDias } from '../models/Cita';

// VIEWMODEL: datos y funciones del formulario de nueva cita / editar cita
// Si recibe citaId es porque se esta editando
export default function useFormCitaViewModel(citasVM, citaId) {
  const original = citaId ? citasVM.buscarCita(citaId) : null;
  const editando = original ? true : false;

  const [pacienteId, setPacienteId] = useState(editando ? original.pacienteId : null);
  const [busqueda, setBusqueda] = useState('');
  const [fecha, setFecha] = useState(editando ? original.fecha : hoy());
  const [hora, setHora] = useState(editando ? original.hora : null);
  const [motivo, setMotivo] = useState(editando ? original.motivo : '');
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false); // muestra el mensaje "¡Listo!"

  const paciente = pacienteId ? citasVM.buscarPaciente(pacienteId) : null;

  // Pacientes cuyo nombre contiene lo que se escribio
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

  // No se puede ir a dias pasados
  const puedeRetroceder = fecha > hoy();

  function cambiarFecha(dias) {
    setFecha(sumarDias(fecha, dias));
    setHora(null); // al cambiar de dia hay que volver a elegir hora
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
    fecha, puedeRetroceder, cambiarFecha,
    hora, elegirHora, estaOcupado,
    motivo, setMotivo,
    error, listo,
    guardar,
  };
}
