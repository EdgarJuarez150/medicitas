import { useEffect, useState } from 'react';
import * as bd from '../models/database';
import { programarRecordatorio, cancelarRecordatorio } from '../models/Notificaciones';
import { Cita, Estado } from '../models/Cita';
import { Paciente } from '../models/Paciente';
import { Doctor } from '../models/Doctor';
import { Usuario } from '../models/Usuario';

export default function useCitasViewModel(usuario: Usuario | null) {
  const [citas, setCitas] = useState<Cita[]>([]);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [doctores, setDoctores] = useState<Doctor[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function recargar(): Promise<void> {
    try {
      const [c, p, d] = await Promise.all([bd.leerCitas(), bd.leerPacientes(), bd.leerDoctores()]);
      setCitas(c);
      setPacientes(p);
      setDoctores(d);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar los datos.');
    }
    setCargando(false);
  }

  useEffect(() => {
    if (!usuario) {
      setCitas([]); setPacientes([]); setDoctores([]);
      return;
    }
    setCargando(true);
    recargar();
    return bd.escucharCambios(recargar);
  }, [usuario?.id]);

  async function guardar(operacion: Promise<string>): Promise<string> {
    const mensaje = await operacion;
    if (mensaje === '') await recargar();
    return mensaje;
  }

  const nombres = (c: Cita) => [buscarPaciente(c.paciente_id)?.nombre ?? 'Paciente', buscarDoctor(c.doctor_id)?.nombre ?? ''] as const;

  const agregarCita = (c: bd.NuevaCita) => guardar(bd.insertarCita(c));

  async function editarCita(id: number, c: bd.NuevaCita): Promise<string> {
    const mensaje = await guardar(bd.actualizarCita(id, c));
    const actual = buscarCita(id);
    if (mensaje === '' && actual?.estado === 'confirmada') {
      const editada = { ...actual, ...c };
      programarRecordatorio(editada, ...nombres(editada));
    }
    return mensaje;
  }

  async function cambiarEstado(id: number, estado: Estado): Promise<string> {
    const mensaje = await guardar(bd.actualizarCita(id, { estado }));
    const cita = buscarCita(id);
    if (mensaje !== '' || !cita) return mensaje;
    if (estado === 'confirmada') return programarRecordatorio({ ...cita, estado }, ...nombres(cita));
    cancelarRecordatorio(id);
    return '';
  }

  async function eliminarCita(id: number): Promise<string> {
    const mensaje = await guardar(bd.borrarCita(id));
    if (mensaje === '') cancelarRecordatorio(id);
    return mensaje;
  }

  async function agregarPaciente(p: bd.NuevoPaciente) {
    const resultado = await bd.insertarPaciente(p);
    if (resultado.error === '') await recargar();
    return resultado;
  }
  const editarPaciente = (id: number, p: bd.NuevoPaciente) => guardar(bd.actualizarPaciente(id, p));

  async function eliminarPaciente(id: number): Promise<string> {
    const suyas = citasDePaciente(id);
    const mensaje = await guardar(bd.borrarPaciente(id));
    if (mensaje === '') suyas.forEach((c) => cancelarRecordatorio(c.id));
    return mensaje;
  }

  const editarDoctor = (id: number, d: bd.DatosDoctor) => guardar(bd.actualizarDoctor(id, d));

  const marcarAsistencia = (id: number, estado: 'atendida' | 'no_asistio') => guardar(bd.marcarAsistencia(id, estado));

  const buscarCita = (id: number | null) => citas.find((c) => c.id === id);
  const buscarPaciente = (id: number | null) => pacientes.find((p) => p.id === id);
  const buscarDoctor = (id: number | null) => doctores.find((d) => d.id === id);
  const citasDePaciente = (id: number) => citas.filter((c) => c.paciente_id === id);

  const horarioOcupado = (doctorId: number, fecha: string, hora: string, idIgnorar: number | null) =>
    citas.some((c) => c.doctor_id === doctorId && c.fecha === fecha && c.hora === hora && c.id !== idIgnorar);

  return {
    citas, pacientes, doctores, cargando, error, recargar,
    agregarCita, editarCita, cambiarEstado, eliminarCita,
    agregarPaciente, editarPaciente, eliminarPaciente,
    editarDoctor, marcarAsistencia,
    buscarCita, buscarPaciente, buscarDoctor, citasDePaciente, horarioOcupado,
  };
}

export type CitasVM = ReturnType<typeof useCitasViewModel>;
