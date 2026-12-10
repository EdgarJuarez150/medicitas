import { useState } from 'react';
import { cifrar, Usuario } from '../models/Usuario';
import { cambiarContrasena } from '../models/database';

const MINIMO = 8;

export default function useCambiarContrasenaViewModel(usuario: Usuario) {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [verContrasenas, setVerContrasenas] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [listo, setListo] = useState(false);

  function validar(): string {
    if (actual === '' || nueva === '' || confirmar === '') return 'Llena los tres campos.';
    if (nueva.length < MINIMO) return 'La contraseña nueva debe tener al menos ' + MINIMO + ' caracteres.';
    if (nueva !== confirmar) return 'La contraseña nueva y la confirmación no coinciden.';
    if (nueva === actual) return 'La contraseña nueva debe ser diferente a la actual.';
    return '';
  }

  async function guardar(): Promise<void> {
    const mensaje = validar();
    if (mensaje !== '') return setError(mensaje);

    setError('');
    setCargando(true);
    try {
      const huellaActual = await cifrar(actual);
      const huellaNueva = await cifrar(nueva);
      if (cambiarContrasena(usuario.id, huellaActual, huellaNueva)) {
        setListo(true);
      } else {
        setError('La contraseña actual no es correcta.');
      }
    } catch (e) {
      setError('No se pudo cambiar la contraseña. Intenta de nuevo.');
    }
    setCargando(false);
  }

  const cambiar = (set: (texto: string) => void) => (texto: string) => {
    set(texto);
    setError('');
  };

  return {
    actual, cambiarActual: cambiar(setActual),
    nueva, cambiarNueva: cambiar(setNueva),
    confirmar, cambiarConfirmar: cambiar(setConfirmar),
    verContrasenas, setVerContrasenas,
    error, cargando, listo, guardar, minimo: MINIMO,
  };
}
