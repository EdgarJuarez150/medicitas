// MODELO: usuarios de prueba de la app

const usuarios = [
  { nombre: 'Recepción', correo: 'rep', contrasena: 'rep123', rol: 'recepcion' },
  { nombre: 'Dr. Andrés Pérez', correo: 'doc', contrasena: 'doc123', rol: 'doctor' },
];

// Regresa el usuario si el correo y la contraseña son correctos
export function buscarUsuario(correo, contrasena) {
  return usuarios.find((u) => u.correo === correo && u.contrasena === contrasena);
}
