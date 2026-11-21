import { useState } from 'react';
import { buscarUsuario } from '../models/Usuario';

export default function useLoginViewModel(alEntrar) {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [verContrasena, setVerContrasena] = useState(false);
  const [error, setError] = useState('');

  function entrar() {
    if (correo === '' || contrasena === '') {
      setError('Escribe tu correo y contraseña.');
      return;
    }

    const usuario = buscarUsuario(correo, contrasena);

    if (usuario) {
      alEntrar(usuario);
    } else {
      setError('Correo o contraseña incorrectos.');
    }
  }

  return {
    correo, setCorreo,
    contrasena, setContrasena,
    verContrasena, setVerContrasena,
    error,
    entrar,
  };
}
