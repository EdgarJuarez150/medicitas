import { useState } from 'react';
import { iniciarSesion } from '../models/database';

export default function useLoginViewModel() {
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [verContrasena, setVerContrasena] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function entrar(): Promise<void> {
    if (usuario.trim() === '' || contrasena === '') return setError('Escribe tu usuario y contraseña.');
    setError('');
    setCargando(true);
    const mensaje = await iniciarSesion(usuario, contrasena);
    setCargando(false);
    if (mensaje !== '') setError(mensaje);
  }

  return { usuario, setUsuario, contrasena, setContrasena, verContrasena, setVerContrasena, error, cargando, entrar };
}
