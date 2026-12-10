import * as SQLite from 'expo-sqlite';
import { usuariosIniciales, Usuario } from './Usuario';
import { pacientesIniciales, Paciente } from './Paciente';
import { citasIniciales, Cita } from './Cita';

const db = SQLite.openDatabaseSync('medicitas.db');

db.execSync('PRAGMA foreign_keys = ON');

type Conteo = { total: number };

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

if ((db.getFirstSync<Conteo>('SELECT COUNT(*) AS total FROM usuarios')?.total ?? 0) === 0) {
  usuariosIniciales.forEach((u) =>
    db.runSync('INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)',
      [u.nombre, u.correo, u.contrasena, u.rol]));
}
if ((db.getFirstSync<Conteo>('SELECT COUNT(*) AS total FROM pacientes')?.total ?? 0) === 0) {
  pacientesIniciales.forEach(insertarPaciente);
  citasIniciales.forEach(insertarCita);
}

export function traducirError(error: unknown): string {
  const texto = error instanceof Error ? error.message : String(error);
  if (texto.includes('citas.fecha')) return 'Ese horario ya está ocupado.';
  if (texto.includes('pacientes.telefono')) return 'Ya existe un paciente con ese teléfono.';
  if (texto.includes('CHECK')) return 'Los datos no son válidos.';
  if (texto.includes('FOREIGN KEY')) return 'El paciente de la cita no existe.';
  return 'No se pudo guardar en la base de datos.';
}

export function buscarUsuario(correo: string, contrasenaCifrada: string): Usuario | null {
  return db.getFirstSync<Usuario>(
    'SELECT id, nombre, correo, rol FROM usuarios WHERE correo = ? AND contrasena = ?',
    [correo.trim().toLowerCase(), contrasenaCifrada]
  );
}

export function cambiarContrasena(id: number, actualCifrada: string, nuevaCifrada: string): boolean {
  const resultado = db.runSync(
    'UPDATE usuarios SET contrasena = ? WHERE id = ? AND contrasena = ?',
    [nuevaCifrada, id, actualCifrada]
  );
  return resultado.changes === 1;
}

export function leerPacientes(): Paciente[] {
  return db.getAllSync<Paciente>('SELECT * FROM pacientes');
}

export function insertarPaciente(p: Paciente): void {
  db.runSync('INSERT INTO pacientes (id, nombre, telefono) VALUES (?, ?, ?)', [p.id, p.nombre, p.telefono]);
}

export function actualizarPaciente(p: Paciente): void {
  db.runSync('UPDATE pacientes SET nombre = ?, telefono = ? WHERE id = ?', [p.nombre, p.telefono, p.id]);
}

export function borrarPaciente(id: number): void {
  db.runSync('DELETE FROM pacientes WHERE id = ?', [id]);
}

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
