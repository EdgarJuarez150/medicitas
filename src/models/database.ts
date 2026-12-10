// =====================================================================
// ARCHIVO: src/models/database.ts
// CAPA: MODELO (datos)
// QUÉ HACE: es la base de datos SQL (SQLite) que vive dentro del celular.
//           Crea las tablas con sus restricciones y tiene TODAS las consultas SQL.
// USA:
//   - expo-sqlite (librería) → abrir la BD y ejecutar SQL
//   - src/models/Usuario.ts  → usuariosIniciales y el tipo Usuario
//   - src/models/Paciente.ts → pacientesIniciales y el tipo Paciente
//   - src/models/Cita.ts     → citasIniciales y el tipo Cita
// LO USAN:
//   - src/viewmodels/useCitasViewModel.ts → leer, insertar, actualizar y borrar citas/pacientes
//   - src/viewmodels/useLoginViewModel.ts → buscarUsuario() para el login
//   - src/viewmodels/useCambiarContrasenaViewModel.ts → cambiarContrasena()
// =====================================================================

import * as SQLite from 'expo-sqlite';
import { usuariosIniciales, Usuario } from './Usuario';
import { pacientesIniciales, Paciente } from './Paciente';
import { citasIniciales, Cita } from './Cita';

// Abre el archivo medicitas.db dentro del celular (si no existe, lo crea)
const db = SQLite.openDatabaseSync('medicitas.db');

// IMPORTANTE: SQLite trae apagadas las llaves foráneas. Se encienden cada vez que se abre.
// Así funciona el ON DELETE CASCADE y no se pueden guardar citas de pacientes que no existen.
db.execSync('PRAGMA foreign_keys = ON');

// Tipo para las consultas que cuentan filas: SELECT COUNT(*) AS total
type Conteo = { total: number };

// ---------------- VERSIÓN DE LA BD ----------------
// "user_version" es un número que SQLite guarda dentro del archivo.
// Si la BD del celular es de una versión anterior (sin restricciones), se borra
// y se vuelve a crear. Si algún día cambias las tablas, sube VERSION a 3, 4...
const VERSION = 2;
const version = db.getFirstSync<{ user_version: number }>('PRAGMA user_version');
if ((version?.user_version ?? 0) < VERSION) {
  db.execSync(`
    DROP TABLE IF EXISTS citas;
    DROP TABLE IF EXISTS pacientes;
    DROP TABLE IF EXISTS usuarios;
    PRAGMA user_version = ${VERSION};
  `);
}

// ---------------- TABLAS Y RESTRICCIONES ----------------
// La BD también revisa los datos, no solo la app:
//   UNIQUE  → no se repite (correo, teléfono, y fecha+hora de una cita)
//   CHECK   → el valor debe cumplir una condición (10 dígitos, estados permitidos)
//   REFERENCES ... ON DELETE CASCADE → al borrar un paciente se borran sus citas
db.execSync(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    correo TEXT NOT NULL UNIQUE,
    contrasena TEXT NOT NULL,
    rol TEXT NOT NULL CHECK (rol IN ('recepcion', 'doctor'))
  );
  CREATE TABLE IF NOT EXISTS pacientes (
    id INTEGER PRIMARY KEY NOT NULL,
    nombre TEXT NOT NULL CHECK (length(trim(nombre)) >= 3),
    telefono TEXT NOT NULL UNIQUE CHECK (length(telefono) = 10)
  );
  CREATE TABLE IF NOT EXISTS citas (
    id INTEGER PRIMARY KEY NOT NULL,
    pacienteId INTEGER NOT NULL REFERENCES pacientes (id) ON DELETE CASCADE,
    fecha TEXT NOT NULL,
    hora TEXT NOT NULL,
    motivo TEXT NOT NULL,
    estado TEXT NOT NULL CHECK (estado IN ('pendiente', 'confirmada', 'atendida', 'no_asistio')),
    UNIQUE (fecha, hora)
  );
`);

// Datos de prueba: solo se insertan si las tablas están vacías (primera vez)
if ((db.getFirstSync<Conteo>('SELECT COUNT(*) AS total FROM usuarios')?.total ?? 0) === 0) {
  usuariosIniciales.forEach((u) =>
    db.runSync('INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)',
      [u.nombre, u.correo, u.contrasena, u.rol]));
}
if ((db.getFirstSync<Conteo>('SELECT COUNT(*) AS total FROM pacientes')?.total ?? 0) === 0) {
  pacientesIniciales.forEach(insertarPaciente);
  citasIniciales.forEach(insertarCita);
}

// ---------------- MENSAJES DE ERROR ----------------
// Cuando una restricción no se cumple, SQLite lanza un error en inglés.
// Esta función lo convierte en un mensaje claro para mostrar en pantalla.
// "unknown" porque en un catch el error puede ser de cualquier tipo.
// ← La usa src/viewmodels/useCitasViewModel.ts en sus try/catch
export function traducirError(error: unknown): string {
  const texto = error instanceof Error ? error.message : String(error);
  if (texto.includes('citas.fecha')) return 'Ese horario ya está ocupado.';
  if (texto.includes('pacientes.telefono')) return 'Ya existe un paciente con ese teléfono.';
  if (texto.includes('CHECK')) return 'Los datos no son válidos.';
  if (texto.includes('FOREIGN KEY')) return 'El paciente de la cita no existe.';
  return 'No se pudo guardar en la base de datos.';
}

// ---------------- USUARIOS ----------------
// Busca por correo y contraseña CIFRADA. Regresa el usuario sin la contraseña, o null.
// ← La llama src/viewmodels/useLoginViewModel.ts
export function buscarUsuario(correo: string, contrasenaCifrada: string): Usuario | null {
  return db.getFirstSync<Usuario>(
    'SELECT id, nombre, correo, rol FROM usuarios WHERE correo = ? AND contrasena = ?',
    [correo.trim().toLowerCase(), contrasenaCifrada]
  );
}

// Cambia la contraseña de un usuario. En la misma consulta revisa que la contraseña
// actual sea correcta (WHERE ... AND contrasena = actual): si no coincide, no cambia nada.
// Regresa true si se cambió (changes = 1 fila modificada).
// ← La llama src/viewmodels/useCambiarContrasenaViewModel.ts
export function cambiarContrasena(id: number, actualCifrada: string, nuevaCifrada: string): boolean {
  const resultado = db.runSync(
    'UPDATE usuarios SET contrasena = ? WHERE id = ? AND contrasena = ?',
    [nuevaCifrada, id, actualCifrada]
  );
  return resultado.changes === 1;
}

// ---------------- PACIENTES ----------------
// Los "?" se reemplazan por los valores del arreglo, en orden.
// Así se evita armar el SQL a mano con los datos (y la inyección de SQL).

export function leerPacientes(): Paciente[] {
  return db.getAllSync<Paciente>('SELECT * FROM pacientes');
}

export function insertarPaciente(p: Paciente): void {
  db.runSync('INSERT INTO pacientes (id, nombre, telefono) VALUES (?, ?, ?)', [p.id, p.nombre, p.telefono]);
}

export function actualizarPaciente(p: Paciente): void {
  db.runSync('UPDATE pacientes SET nombre = ?, telefono = ? WHERE id = ?', [p.nombre, p.telefono, p.id]);
}

// Sus citas se borran solas gracias a ON DELETE CASCADE
export function borrarPaciente(id: number): void {
  db.runSync('DELETE FROM pacientes WHERE id = ?', [id]);
}

// ---------------- CITAS ----------------

export function leerCitas(): Cita[] {
  return db.getAllSync<Cita>('SELECT * FROM citas');
}

export function insertarCita(c: Cita): void {
  db.runSync(
    'INSERT INTO citas (id, pacienteId, fecha, hora, motivo, estado) VALUES (?, ?, ?, ?, ?, ?)',
    [c.id, c.pacienteId, c.fecha, c.hora, c.motivo, c.estado]
  );
}

export function actualizarCita(c: Cita): void {
  db.runSync(
    'UPDATE citas SET pacienteId = ?, fecha = ?, hora = ?, motivo = ?, estado = ? WHERE id = ?',
    [c.pacienteId, c.fecha, c.hora, c.motivo, c.estado, c.id]
  );
}

export function borrarCita(id: number): void {
  db.runSync('DELETE FROM citas WHERE id = ?', [id]);
}
