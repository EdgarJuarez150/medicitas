// =====================================================================
// ARCHIVO: src/models/database.js
// CAPA: MODELO (datos)
// QUÉ HACE: es la base de datos SQL (SQLite) que vive dentro del celular.
//           Aquí están TODAS las consultas SQL de la app.
// USA:
//   - expo-sqlite (librería)            → para abrir la BD y ejecutar SQL
//   - src/models/Paciente.js            → pacientesIniciales (datos de prueba)
//   - src/models/Cita.js                → citasIniciales (datos de prueba)
// LO USAN:
//   - src/viewmodels/useCitasViewModel.js   → leer, insertar, actualizar y borrar
//   - src/viewmodels/useBaseDatosViewModel.js → ejecutarSQL() para la pantalla "Base de datos"
// =====================================================================

import * as SQLite from 'expo-sqlite';
import { pacientesIniciales } from './Paciente';
import { citasIniciales } from './Cita';

// Abre el archivo medicitas.db dentro del celular (si no existe, lo crea)
const db = SQLite.openDatabaseSync('medicitas.db');

// Crea las dos tablas si todavía no existen.
// "citas.pacienteId" es la llave foránea que une cada cita con su paciente.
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

// Datos de prueba: solo se insertan si la tabla de pacientes está vacía (primera vez)
const conteo = db.getFirstSync('SELECT COUNT(*) AS total FROM pacientes');
if (conteo.total === 0) {
  pacientesIniciales.forEach(insertarPaciente);
  citasIniciales.forEach(insertarCita);
}

// ---------------- PACIENTES ----------------
// Los "?" se reemplazan por los valores del arreglo, en orden.
// Así se evita armar el SQL a mano con los datos.

export function leerPacientes() {
  return db.getAllSync('SELECT * FROM pacientes');
}

export function insertarPaciente(p) {
  db.runSync('INSERT INTO pacientes (id, nombre, telefono) VALUES (?, ?, ?)', [p.id, p.nombre, p.telefono]);
}

export function actualizarPaciente(p) {
  db.runSync('UPDATE pacientes SET nombre = ?, telefono = ? WHERE id = ?', [p.nombre, p.telefono, p.id]);
}

// Primero borra las citas del paciente y luego al paciente
export function borrarPaciente(id) {
  db.runSync('DELETE FROM citas WHERE pacienteId = ?', [id]);
  db.runSync('DELETE FROM pacientes WHERE id = ?', [id]);
}

// ---------------- CITAS ----------------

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

// ---------------- CONSOLA SQL ----------------
// Ejecuta un comando SQL escrito a mano en la pantalla "Base de datos"
// (src/views/BaseDatosView.js → src/viewmodels/useBaseDatosViewModel.js → aquí).
// Si es SELECT regresa las filas; si es UPDATE/DELETE/INSERT regresa cuántas filas cambió.
// Si el comando está mal escrito, SQLite lanza un error que atrapa el ViewModel.
export function ejecutarSQL(comando) {
  const texto = comando.trim();
  if (texto.toUpperCase().startsWith('SELECT')) {
    return { filas: db.getAllSync(texto) };
  }
  const resultado = db.runSync(texto);
  return { cambios: resultado.changes };
}
