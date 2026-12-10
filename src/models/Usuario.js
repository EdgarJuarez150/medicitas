// =====================================================================
// ARCHIVO: src/models/Usuario.js
// CAPA: MODELO (datos)
// QUÉ HACE: tiene los usuarios de prueba y la función que revisa
//           si el correo y la contraseña son correctos.
// LO USA:
//   - src/viewmodels/useLoginViewModel.js → llama a buscarUsuario()
//     cuando el usuario presiona "Entrar" en src/views/LoginView.js
// =====================================================================

// Usuarios que pueden entrar a la app. El "rol" decide qué puede hacer cada uno:
// 'recepcion' puede hacer todo y 'doctor' solo consulta.
const usuarios = [
  { nombre: 'Recepción', correo: 'recepcion@medicitas.com', contrasena: 'recepcion123', rol: 'recepcion' },
  { nombre: 'Dr. Andrés Pérez', correo: 'doctor@medicitas.com', contrasena: 'doctor123', rol: 'doctor' },
];

// Busca un usuario con ese correo Y esa contraseña.
// Regresa el usuario si lo encuentra, o undefined si los datos están mal.
// ← La llama: src/viewmodels/useLoginViewModel.js (función entrar)
export function buscarUsuario(correo, contrasena) {
  return usuarios.find((u) => u.correo === correo && u.contrasena === contrasena);
}
