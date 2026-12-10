// =====================================================================
// ARCHIVO: src/viewmodels/useLoginViewModel.js
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: guarda lo que se escribe en el login y revisa si los datos son correctos.
// USA:
//   - src/models/Usuario.js  → cifrar() convierte la contraseña en su huella SHA-256
//   - src/models/database.js → buscarUsuario() busca en la tabla "usuarios"
// LO USA:
//   - src/views/LoginView.js → lo crea y le pasa "alEntrar" (que viene de App.js)
// FLUJO: LoginView (botón Entrar) → entrar() → cifrar() → buscarUsuario() en la BD
//        → si es correcto, alEntrar(usuario) avisa a App.js para abrir Inicio.
// =====================================================================

import { useState } from 'react';
import { cifrar } from '../models/Usuario';
import { buscarUsuario } from '../models/database';

export default function useLoginViewModel(alEntrar) {
  // Lo que el usuario escribe y lo que se muestra en pantalla
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [verContrasena, setVerContrasena] = useState(false); // ojo para ver/ocultar la contraseña
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);           // el botón muestra un círculo girando

  // Se ejecuta al presionar "Entrar" en src/views/LoginView.js.
  // Es async porque cifrar la contraseña toma un momento.
  async function entrar() {
    if (correo === '' || contrasena === '') {
      setError('Escribe tu correo y contraseña.');
      return;
    }

    setCargando(true);
    try {
      // IMPORTANTE: se compara la huella cifrada, nunca la contraseña escrita
      const huella = await cifrar(contrasena);       // → src/models/Usuario.js
      const usuario = buscarUsuario(correo, huella); // → src/models/database.js

      if (usuario) {
        alEntrar(usuario); // → Envía el usuario a App.js (setUsuario), que abre Inicio
        return;
      }
      setError('Correo o contraseña incorrectos.');
    } catch (e) {
      setError('No se pudo iniciar sesión. Intenta de nuevo.');
    }
    setCargando(false);
  }

  return { correo, setCorreo, contrasena, setContrasena, verContrasena, setVerContrasena, error, cargando, entrar };
}
