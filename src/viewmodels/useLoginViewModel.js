// =====================================================================
// ARCHIVO: src/viewmodels/useLoginViewModel.js
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: guarda lo que se escribe en el login y revisa si los datos son correctos.
// USA:
//   - src/models/Usuario.js → buscarUsuario() para comprobar correo y contraseña
// LO USA:
//   - src/views/LoginView.js → lo crea y le pasa "alEntrar" (que viene de App.js)
// FLUJO: LoginView (botón Entrar) → entrar() → Usuario.js → si es correcto,
//        alEntrar(usuario) avisa a App.js para que cambie a la pantalla de inicio.
// =====================================================================

import { useState } from 'react';
import { buscarUsuario } from '../models/Usuario';

export default function useLoginViewModel(alEntrar) {
  // Lo que el usuario escribe y lo que se muestra en pantalla
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [verContrasena, setVerContrasena] = useState(false); // ojo para ver/ocultar la contraseña
  const [error, setError] = useState('');

  // Se ejecuta al presionar "Entrar" en src/views/LoginView.js
  function entrar() {
    if (correo === '' || contrasena === '') {
      setError('Escribe tu correo y contraseña.');
      return;
    }

    // → Llama a src/models/Usuario.js para buscar al usuario
    const usuario = buscarUsuario(correo, contrasena);

    if (usuario) {
      alEntrar(usuario); // → Envía el usuario a App.js (setUsuario), que abre la pantalla de inicio
    } else {
      setError('Correo o contraseña incorrectos.');
    }
  }

  // Todo lo que la vista puede usar
  return { correo, setCorreo, contrasena, setContrasena, verContrasena, setVerContrasena, error, entrar };
}
