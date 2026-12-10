// =====================================================================
// ARCHIVO: src/models/Usuario.js
// CAPA: MODELO (datos)
// QUÉ HACE: tiene los usuarios iniciales (con la contraseña YA CIFRADA)
//           y la función que cifra una contraseña con SHA-256.
// USA:
//   - expo-crypto (librería) → para cifrar con SHA-256
// LO USAN:
//   - src/models/database.js → mete usuariosIniciales en la tabla "usuarios" la primera vez
//   - src/viewmodels/useLoginViewModel.js → llama a cifrar() con lo que escribió el usuario
// =====================================================================

import * as Crypto from 'expo-crypto';

// IMPORTANTE: aquí ya NO están las contraseñas reales, solo su "huella" SHA-256.
// SHA-256 no se puede revertir: con la huella no se puede saber la contraseña.
// Las contraseñas de prueba están en el README, no en el código.
export const usuariosIniciales = [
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
// Es asíncrona (await) porque el cifrado lo hace el celular por fuera de JavaScript.
// ← La llama: src/viewmodels/useLoginViewModel.js (función entrar)
export function cifrar(contrasena) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, contrasena);
}
