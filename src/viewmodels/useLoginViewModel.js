import { useState } from 'react';
import { cifrar } from '../models/Usuario';
import { buscarUsuario } from '../models/database';

export default function useLoginViewModel(alEntrar) {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [verContrasena, setVerContrasena] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function entrar() {
    if (correo === '' || contrasena === '') {
      setError('Escribe tu correo y contraseña.');
      return;
    }

    setCargando(true);
    try {
      const huella = await cifrar(contrasena);
      const usuario = buscarUsuario(correo, huella);

      if (usuario) {
        alEntrar(usuario);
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
