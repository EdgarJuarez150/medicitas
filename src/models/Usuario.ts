export type Rol = 'admin' | 'recepcion' | 'doctor' | 'sin_acceso';

export interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  usuario: string;
  rol: Rol;
  debe_cambiar: boolean;
  activo: boolean;
}

export const nombresRol: Record<Rol, string> = {
  admin: 'Administrador',
  recepcion: 'Recepción',
  doctor: 'Doctor',
  sin_acceso: 'Sin acceso',
};

const DOMINIO = '@medicitas.app';
export function aCorreo(usuario: string): string {
  const u = usuario.trim().toLowerCase();
  return u.includes('@') ? u : u + DOMINIO;
}

export const CONTRASENA_GENERICA = 'MediCitas2026';

export function validarCuenta(nombre: string, usuario: string, contrasena: string): string {
  if (nombre.trim().length < 3) return 'Escribe el nombre completo.';
  if (!/^[a-z0-9._]{3,20}$/.test(usuario)) return 'Usuario: de 3 a 20 letras minúsculas, números, punto o guion bajo (sin espacios).';
  if (usuario === 'admin') return 'Ese nombre de usuario está reservado.';
  if (contrasena.length < 8) return 'La contraseña genérica debe tener al menos 8 caracteres.';
  return '';
}
