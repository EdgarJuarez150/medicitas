import { useState } from 'react';
import { hoy, sumarDias, horaActual } from '../models/Cita';
import { validarPaciente, Paciente } from '../models/Paciente';
import { CitasVM } from './useCitasViewModel';

export default function useFormCitaViewModel(citasVM: CitasVM, citaId: number | null) {
  const original = citaId ? citasVM.buscarCita(citaId) : undefined;
  const editando = original !== undefined;

  const [pacienteId, setPacienteId] = useState<number | null>(original?.pacienteId ?? null);
  const [busqueda, setBusqueda] = useState('');
  const [fecha, setFecha] = useState(original?.fecha ?? hoy());
  const [hora, setHora] = useState<string | null>(original?.hora ?? null);
  const [motivo, setMotivo] = useState(original?.motivo ?? '');
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false);

  const [verNuevoPaciente, setVerNuevoPaciente] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoTelefono, setNuevoTelefono] = useState('');
  const [errorPaciente, setErrorPaciente] = useState('');

  const paciente: Paciente | null = citasVM.buscarPaciente(pacienteId) ?? null;

  const sugerencias = busqueda === ''
    ? []
    : citasVM.pacientes.filter((p) => p.nombre.toLowerCase().includes(busqueda.toLowerCase()));

  function elegirPaciente(p: Paciente): void {
    setPacienteId(p.id);
    setBusqueda('');
    setError('');
  }

  function abrirNuevoPaciente(): void {
    setNuevoNombre(busqueda);
    setNuevoTelefono('');
    setErrorPaciente('');
    setVerNuevoPaciente(true);
  }

  function cambiarNuevoTelefono(texto: string): void {
    setNuevoTelefono(texto.replace(/[^0-9]/g, '').slice(0, 10));
  }

  function registrarPaciente(): void {
    const mensaje = validarPaciente(nuevoNombre, nuevoTelefono, citasVM.pacientes, null);
    if (mensaje !== '') return setErrorPaciente(mensaje);

    const resultado = citasVM.agregarPaciente({ nombre: nuevoNombre.trim(), telefono: nuevoTelefono });
    if (resultado.paciente === null) return setErrorPaciente(resultado.error);

    setPacienteId(resultado.paciente.id);
    setBusqueda('');
    setVerNuevoPaciente(false);
  }

  const puedeRetroceder = fecha > hoy();

  function cambiarFecha(dias: number): void {
    setFecha(sumarDias(fecha, dias));
    setHora(null);
  }

  function elegirHora(h: string): void {
    setHora(h);
    setError('');
  }

  function yaPaso(h: string): boolean {
    return fecha === hoy() && h <= horaActual();
  }

  function noDisponible(h: string): boolean {
    return yaPaso(h) || citasVM.horarioOcupado(fecha, h, original?.id ?? null);
  }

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
