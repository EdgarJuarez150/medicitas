import * as Crypto from 'expo-crypto';

export type Rol = 'recepcion' | 'doctor';

export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: Rol;
}

interface UsuarioInicial {
  nombre: string;
  correo: string;
  contrasena: string;
  rol: Rol;
}

export const usuariosIniciales: UsuarioInicial[] = [
  {
    nombre: 'Recepción',
    correo: 'recepcion@medicitas.com',
    contrasena: 'e7af7bf39dbc423a5e12298ae05f86bb3b227d8b9d7c3656b9990ffeb0015219',
    rol: 'recepcion',
  },
  {
    nombre: 'Dr. Andrés Pérez',
    correo: 'doctor@medicitas.com',
    contrasena: 'f348d5628621f3d8f59c8cabda0f8eb0aa7e0514a90be7571020b1336f26c113',
    rol: 'doctor',
  },
];

export function cifrar(contrasena: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, contrasena);
}
