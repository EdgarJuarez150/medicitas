import { useState } from 'react';
import { validarPaciente } from '../models/Paciente';
import { hoy } from '../models/Cita';

export default function useFormPacienteViewModel(citasVM, pacienteId) {
  const original = pacienteId ? citasVM.buscarPaciente(pacienteId) : null;
  const editando = Boolean(original);

  const [nombre, setNombre] = useState(editando ? original.nombre : '');
  const [telefono, setTelefono] = useState(editando ? original.telefono : '');
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false);
  const [verEliminar, setVerEliminar] = useState(false);

  function cambiarNombre(texto) {
    setNombre(texto);
    setError('');
  }

  function cambiarTelefono(texto) {
    setTelefono(texto.replace(/[^0-9]/g, '').slice(0, 10));
    setError('');
  }

  function guardar() {
    const mensaje = validarPaciente(nombre, telefono, citasVM.pacientes, editando ? original.id : null);
    if (mensaje !== '') return setError(mensaje);

    const datos = { nombre: nombre.trim(), telefono };
    const errorBD = editando ? citasVM.editarPaciente(original.id, datos) : citasVM.agregarPaciente(datos).error;
    if (errorBD !== '') return setError(errorBD);

    setListo(true);
  }

  function eliminar() {
    const errorBD = citasVM.eliminarPaciente(original.id);
    setVerEliminar(false);
    if (errorBD !== '') {
      setError(errorBD);
      return false;
    }
    return true;
  }

  const citas = editando ? citasVM.citasDePaciente(original.id) : [];
  const clave = (c) => c.fecha + ' ' + c.hora;
  const proximas = citas.filter((c) => c.fecha >= hoy()).sort((a, b) => clave(a).localeCompare(clave(b)));
  const anteriores = citas.filter((c) => c.fecha < hoy()).sort((a, b) => clave(b).localeCompare(clave(a)));

  return {
    editando, nombre, cambiarNombre, telefono, cambiarTelefono,
    error, listo, guardar, verEliminar, setVerEliminar, eliminar,
    numCitas: citas.length, proximas, anteriores,
  };
}
