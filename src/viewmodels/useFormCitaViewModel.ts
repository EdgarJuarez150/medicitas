import { useState } from 'react';
import { hoy, sumarDias, horaActual, horariosDeDoctor, atiendeEseDia } from '../models/Cita';
import { validarPaciente, Paciente } from '../models/Paciente';
import { CitasVM } from './useCitasViewModel';

export default function useFormCitaViewModel(citasVM: CitasVM, citaId: number | null) {
  const original = citaId ? citasVM.buscarCita(citaId) : undefined;
  const editando = original !== undefined;

  const [pacienteId, setPacienteId] = useState<number | null>(original?.paciente_id ?? null);
  const activos = citasVM.doctores.filter((d) => d.activo || d.id === original?.doctor_id);
  const [doctorId, setDoctorId] = useState<number | null>(original?.doctor_id ?? activos[0]?.id ?? null);
  const [busqueda, setBusqueda] = useState('');
  const [fecha, setFecha] = useState(original?.fecha ?? hoy());
  const [hora, setHora] = useState<string | null>(original?.hora ?? null);
  const [motivo, setMotivo] = useState(original?.motivo ?? '');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [listo, setListo] = useState(false);

  const [verNuevoPaciente, setVerNuevoPaciente] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoTelefono, setNuevoTelefono] = useState('');
  const [errorPaciente, setErrorPaciente] = useState('');

  const paciente: Paciente | null = citasVM.buscarPaciente(pacienteId) ?? null;
  const doctor = citasVM.buscarDoctor(doctorId);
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

  const cambiarNuevoTelefono = (t: string) => setNuevoTelefono(t.replace(/[^0-9]/g, '').slice(0, 10));

  async function registrarPaciente(): Promise<void> {
    const mensaje = validarPaciente(nuevoNombre, nuevoTelefono, citasVM.pacientes, null);
    if (mensaje !== '') return setErrorPaciente(mensaje);
    const resultado = await citasVM.agregarPaciente({ nombre: nuevoNombre.trim(), telefono: nuevoTelefono });
    if (!resultado.paciente) return setErrorPaciente(resultado.error);
    setPacienteId(resultado.paciente.id);
    setBusqueda('');
    setVerNuevoPaciente(false);
  }

  function elegirDoctor(id: number): void {
    setDoctorId(id);
    setHora(null);
  }

  const puedeRetroceder = fecha > hoy();
  function cambiarFecha(dias: number): void {
    setFecha(sumarDias(fecha, dias));
    setHora(null);
  }

  const horarios = doctor ? horariosDeDoctor(doctor) : [];
  const atiende = doctor ? atiendeEseDia(doctor, fecha) : false;

  const yaPaso = (h: string) => fecha === hoy() && h <= horaActual();

  function noDisponible(h: string): boolean {
    if (!doctor || !atiende) return true;
    return yaPaso(h) || citasVM.horarioOcupado(doctor.id, fecha, h, original?.id ?? null);
  }

  async function guardar(): Promise<void> {
    if (!paciente) return setError('Selecciona un paciente.');
    if (!doctor) return setError('Selecciona un doctor.');
    if (!hora) return setError('Selecciona un horario.');
    if (yaPaso(hora)) return setError('Ese horario ya pasó. Elige otro.');

    const datos = { paciente_id: paciente.id, doctor_id: doctor.id, fecha, hora, motivo: motivo.trim() || 'Consulta general' };
    setGuardando(true);
    const mensaje = original ? await citasVM.editarCita(original.id, datos) : await citasVM.agregarCita(datos);
    setGuardando(false);
    if (mensaje !== '') return setError(mensaje);
    setListo(true);
  }

  return {
    editando,
    paciente, busqueda, setBusqueda, sugerencias, elegirPaciente, quitarPaciente: () => setPacienteId(null),
    verNuevoPaciente, setVerNuevoPaciente, abrirNuevoPaciente,
    nuevoNombre, setNuevoNombre, nuevoTelefono, cambiarNuevoTelefono, errorPaciente, registrarPaciente,
    doctores: activos, doctor, elegirDoctor,
    fecha, puedeRetroceder, cambiarFecha, atiende,
    horarios, hora, elegirHora: (h: string) => { setHora(h); setError(''); }, noDisponible,
    motivo, setMotivo,
    error, guardando, listo, guardar,
  };
}
