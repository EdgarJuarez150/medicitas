const usuarios = [
  { nombre: 'Recepción', correo: 'recepcion@medicitas.com', contrasena: 'recepcion123', rol: 'recepcion' },
  { nombre: 'Dr. Andrés Pérez', correo: 'doctor@medicitas.com', contrasena: 'doctor123', rol: 'doctor' },
];

export function buscarUsuario(correo, contrasena) {
  return usuarios.find((u) => u.correo === correo && u.contrasena === contrasena);
}
