import * as SQLite from 'expo-sqlite';
import { pacientesIniciales } from './Paciente';
import { citasIniciales } from './Cita';

// MODELO: base de datos SQL (SQLite) dentro del celular
// Aquí están todas las consultas SQL; los ViewModels solo llaman estas funciones

// Abre la base de datos (si no existe, la crea)
const db = SQLite.openDatabaseSync('medicitas.db');

// Crea las tablas la primera vez
db.execSync(`
  CREATE TABLE IF NOT EXISTS pacientes (
    id INTEGER PRIMARY KEY NOT NULL,
    nombre TEXT NOT NULL,
    telefono TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS citas (
    id INTEGER PRIMARY KEY NOT NULL,
    pacienteId INTEGER NOT NULL,
    fecha TEXT NOT NULL,
    hora TEXT NOT NULL,
    motivo TEXT NOT NULL,
    estado TEXT NOT NULL,
    FOREIGN KEY (pacienteId) REFERENCES pacientes (id)
  );
`);

// Inserta los datos de prueba solo si la tabla de pacientes está vacía
const conteo = db.getFirstSync('SELECT COUNT(*) AS total FROM pacientes');
if (conteo.total === 0) {
  pacientesIniciales.forEach((p) => insertarPaciente(p));
  citasIniciales.forEach((c) => insertarCita(c));
}

// ---------- PACIENTES ----------

export function leerPacientes() {
  return db.getAllSync('SELECT * FROM pacientes');
}

export function insertarPaciente(p) {
  db.runSync('INSERT INTO pacientes (id, nombre, telefono) VALUES (?, ?, ?)', [p.id, p.nombre, p.telefono]);
}

export function actualizarPaciente(p) {
  db.runSync('UPDATE pacientes SET nombre = ?, telefono = ? WHERE id = ?', [p.nombre, p.telefono, p.id]);
}

// Borra al paciente y también sus citas
export function borrarPaciente(id) {
  db.runSync('DELETE FROM citas WHERE pacienteId = ?', [id]);
  db.runSync('DELETE FROM pacientes WHERE id = ?', [id]);
}

// ---------- CITAS ----------

export function leerCitas() {
  return db.getAllSync('SELECT * FROM citas');
}

export function insertarCita(c) {
  db.runSync(
    'INSERT INTO citas (id, pacienteId, fecha, hora, motivo, estado) VALUES (?, ?, ?, ?, ?, ?)',
    [c.id, c.pacienteId, c.fecha, c.hora, c.motivo, c.estado]
  );
}

export function actualizarCita(c) {
  db.runSync(
    'UPDATE citas SET pacienteId = ?, fecha = ?, hora = ?, motivo = ?, estado = ? WHERE id = ?',
    [c.pacienteId, c.fecha, c.hora, c.motivo, c.estado, c.id]
  );
}

export function borrarCita(id) {
  db.runSync('DELETE FROM citas WHERE id = ?', [id]);
}
