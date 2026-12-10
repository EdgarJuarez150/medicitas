import * as SQLite from 'expo-sqlite';
import { pacientesIniciales } from './Paciente';
import { citasIniciales } from './Cita';

const db = SQLite.openDatabaseSync('medicitas.db');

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

const conteo = db.getFirstSync('SELECT COUNT(*) AS total FROM pacientes');
if (conteo.total === 0) {
  pacientesIniciales.forEach(insertarPaciente);
  citasIniciales.forEach(insertarCita);
}

export function leerPacientes() {
  return db.getAllSync('SELECT * FROM pacientes');
}

export function insertarPaciente(p) {
  db.runSync('INSERT INTO pacientes (id, nombre, telefono) VALUES (?, ?, ?)', [p.id, p.nombre, p.telefono]);
}

export function actualizarPaciente(p) {
  db.runSync('UPDATE pacientes SET nombre = ?, telefono = ? WHERE id = ?', [p.nombre, p.telefono, p.id]);
}

export function borrarPaciente(id) {
  db.runSync('DELETE FROM citas WHERE pacienteId = ?', [id]);
  db.runSync('DELETE FROM pacientes WHERE id = ?', [id]);
}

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

export function ejecutarSQL(comando) {
  const texto = comando.trim();
  if (texto.toUpperCase().startsWith('SELECT')) {
    return { filas: db.getAllSync(texto) };
  }
  const resultado = db.runSync(texto);
  return { cambios: resultado.changes };
}
