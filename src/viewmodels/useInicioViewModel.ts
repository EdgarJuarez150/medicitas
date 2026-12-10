import { useState } from 'react';
import { hoy, sumarDias, Estado } from '../models/Cita';
import { CitasVM } from './useCitasViewModel';

export type Filtro = 'todas' | Estado;

export default function useInicioViewModel(citasVM: CitasVM) {
  const [fecha, setFecha] = useState(hoy());
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [doctorId, setDoctorId] = useState<number | null>(null);

  const citasDelDia = citasVM.citas
    .filter((c) => c.fecha === fecha && (doctorId === null || c.doctor_id === doctorId))
    .sort((a, b) => a.hora.localeCompare(b.hora));

  const contar = (estado: Estado): number => citasDelDia.filter((c) => c.estado === estado).length;

  const atendidas = contar('atendida');
  const faltaron = contar('no_asistio');
  const resumen = {
    total: citasDelDia.length,
    atendidas,
    faltaron,
    asistencia: atendidas + faltaron === 0 ? '—' : Math.round((atendidas / (atendidas + faltaron)) * 100) + '%',
  };

  const lista = filtro === 'todas' ? citasDelDia : citasDelDia.filter((c) => c.estado === filtro);

  return {
    fecha, esHoy: fecha === hoy(),
    anterior: () => setFecha(sumarDias(fecha, -1)),
    siguiente: () => setFecha(sumarDias(fecha, 1)),
    filtro, setFiltro, doctorId, setDoctorId, contar, resumen, lista,
  };
}
