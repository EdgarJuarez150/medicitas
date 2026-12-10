// =====================================================================
// ARCHIVO: src/viewmodels/useInicioViewModel.js
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: lógica de la pantalla principal: fecha elegida, filtro,
//           citas del día ordenadas y el resumen del día (asistencia).
// USA:
//   - src/models/Cita.js → hoy() y sumarDias()
//   - citasVM (src/viewmodels/useCitasViewModel.js, llega desde App.js → InicioView)
//       → lista de citas
// LO USA:
//   - src/views/InicioView.js
// =====================================================================

import { useState } from 'react';
import { hoy, sumarDias } from '../models/Cita';

export default function useInicioViewModel(citasVM) {
  const [fecha, setFecha] = useState(hoy());
  const [filtro, setFiltro] = useState('todas'); // 'todas' o uno de los 4 estados

  // Citas de la fecha elegida, ordenadas por hora ('09:00' antes que '10:30')
  const citasDelDia = citasVM.citas
    .filter((c) => c.fecha === fecha)
    .sort((a, b) => a.hora.localeCompare(b.hora));

  // Cuántas citas hay de un estado en el día (para los filtros y el resumen)
  const contar = (estado) => citasDelDia.filter((c) => c.estado === estado).length;

  // RESUMEN DEL DÍA: % de asistencia = atendidas entre las que ya se cerraron (atendidas + faltas).
  // Es el dato que le importa al consultorio: cuántos pacientes faltan.
  const atendidas = contar('atendida');
  const faltaron = contar('no_asistio');
  const cerradas = atendidas + faltaron;
  const resumen = {
    total: citasDelDia.length,
    atendidas,
    faltaron,
    asistencia: cerradas === 0 ? '—' : Math.round((atendidas / cerradas) * 100) + '%',
  };

  // Lista que se muestra según el filtro elegido
  const lista = filtro === 'todas' ? citasDelDia : citasDelDia.filter((c) => c.estado === filtro);

  return {
    fecha, esHoy: fecha === hoy(),
    anterior: () => setFecha(sumarDias(fecha, -1)),
    siguiente: () => setFecha(sumarDias(fecha, 1)),
    filtro, setFiltro, contar, resumen, lista,
  };
}
