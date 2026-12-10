import { useState } from 'react';
import { validarPaciente } from '../models/Paciente';

// VIEWMODEL: formulario para nuevo paciente y para editar paciente
// Si recibe pacienteId es porque se esta editando
export default function useFormPacienteViewModel(citasVM, pacienteId) {
  const original = pacienteId ? citasVM.buscarPaciente(pacienteId) : null;
  const editando = original ? true : false;

  const [nombre, setNombre] = useState(editando ? original.nombre : '');
  const [telefono, setTelefono] = useState(editando ? original.telefono : '');
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false); // muestra el mensaje "¡Listo!"
  const [verEliminar, setVerEliminar] = useState(false); // dialogo para eliminar

  function cambiarNombre(texto) {
    setNombre(texto);
    setError('');
  }

  // Solo deja escribir numeros y maximo 10
  function cambiarTelefono(texto) {
    setTelefono(texto.replace(/[^0-9]/g, '').slice(0, 10));
    setError('');
  }

  function guardar() {
    const mensaje = validarPaciente(nombre, telefono, citasVM.pacientes, editando ? original.id : null);
    if (mensaje !== '') {
      setError(mensaje);
      return;
    }

    const datos = { nombre: nombre.trim(), telefono: telefono };
    if (editando) {
      citasVM.editarPaciente(original.id, datos);
    } else {
      citasVM.agregarPaciente(datos);
    }
    setListo(true);
  }

  // Cuantas citas se borrarian junto con el paciente
  const numCitas = editando ? citasVM.citasDePaciente(original.id) : 0;

  return {
    editando, nombre, cambiarNombre, telefono, cambiarTelefono,
    error, listo, guardar,
    verEliminar, setVerEliminar, numCitas,
  };
}
