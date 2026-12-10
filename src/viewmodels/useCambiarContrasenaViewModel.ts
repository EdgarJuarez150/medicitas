// =====================================================================
// ARCHIVO: src/viewmodels/useCambiarContrasenaViewModel.ts
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: lógica de la pantalla "Cambiar contraseña": valida las reglas,
//           cifra las contraseñas y guarda la nueva en la BD.
// USA:
//   - src/models/Usuario.ts  → cifrar() y el tipo Usuario
//   - src/models/database.ts → cambiarContrasena() hace el UPDATE en la tabla "usuarios"
// LO USA:
//   - src/views/CambiarContrasenaView.tsx → le pasa el usuario que inició sesión (viene de App.tsx)
// =====================================================================

import { useState } from 'react';
import { cifrar, Usuario } from '../models/Usuario';
import { cambiarContrasena } from '../models/database';

const MINIMO = 8; // largo mínimo de la contraseña nueva

export default function useCambiarContrasenaViewModel(usuario: Usuario) {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [verContrasenas, setVerContrasenas] = useState(false); // un solo ojo para los 3 campos
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [listo, setListo] = useState(false); // diálogo "¡Listo!"

  // REGLAS antes de tocar la BD. Regresa el mensaje de error o '' si todo está bien.
  function validar(): string {
    if (actual === '' || nueva === '' || confirmar === '') return 'Llena los tres campos.';
    if (nueva.length < MINIMO) return 'La contraseña nueva debe tener al menos ' + MINIMO + ' caracteres.';
    if (nueva !== confirmar) return 'La contraseña nueva y la confirmación no coinciden.';
    if (nueva === actual) return 'La contraseña nueva debe ser diferente a la actual.';
    return '';
  }

  // Se ejecuta al presionar "Guardar" en src/views/CambiarContrasenaView.tsx.
  // Cifra las dos contraseñas (→ src/models/Usuario.ts) y las manda a la BD
  // (→ src/models/database.ts), que solo cambia si la actual es correcta.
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

  // Cada vez que se escribe se borra el error anterior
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
