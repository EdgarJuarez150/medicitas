// =====================================================================
// ARCHIVO: src/models/Usuario.ts
// CAPA: MODELO (datos)
// QUÉ HACE: tipos de usuario, los usuarios iniciales (con la contraseña
//           YA CIFRADA) y la función que cifra una contraseña con SHA-256.
// USA:
//   - expo-crypto (librería) → para cifrar con SHA-256
// LO USAN:
//   - src/models/database.ts → mete usuariosIniciales en la tabla "usuarios" la primera vez
//   - src/viewmodels/useLoginViewModel.ts → llama a cifrar() con lo que escribió el usuario
//   - src/viewmodels/useCambiarContrasenaViewModel.ts → llama a cifrar() con la actual y la nueva
//   - App.tsx y src/views/*.tsx → usan el tipo Usuario
// =====================================================================

import * as Crypto from 'expo-crypto';

export type Rol = 'recepcion' | 'doctor';

// Usuario que ya inició sesión (sin contraseña: la app nunca la necesita después del login)
export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: Rol;
}

// Usuario como se guarda la primera vez en la tabla (con la huella de la contraseña)
interface UsuarioInicial {
  nombre: string;
  correo: string;
  contrasena: string; // huella SHA-256, NO la contraseña
  rol: Rol;
}

// IMPORTANTE: aquí ya NO están las contraseñas reales, solo su "huella" SHA-256.
// SHA-256 no se puede revertir: con la huella no se puede saber la contraseña.
// Las contraseñas de prueba están en el README, no en el código.
export const usuariosIniciales: UsuarioInicial[] = [
  {
    nombre: 'Recepción',
    correo: 'recepcion@medicitas.com',
    contrasena: 'e7af7bf39dbc423a5e12298ae05f86bb3b227d8b9d7c3656b9990ffeb0015219',
    rol: 'recepcion', // puede hacer todo
  },
  {
    nombre: 'Dr. Andrés Pérez',
    correo: 'doctor@medicitas.com',
    contrasena: 'f348d5628621f3d8f59c8cabda0f8eb0aa7e0514a90be7571020b1336f26c113',
    rol: 'doctor', // solo consulta
  },
];

// Convierte la contraseña escrita en su huella SHA-256 (texto de 64 caracteres).
// Es asíncrona (Promise) porque el cifrado lo hace el celular por fuera de JavaScript.
// ← La llama: src/viewmodels/useLoginViewModel.ts (función entrar)
export function cifrar(contrasena: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, contrasena);
}
