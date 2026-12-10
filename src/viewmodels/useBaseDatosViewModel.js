// =====================================================================
// ARCHIVO: src/viewmodels/useBaseDatosViewModel.js
// CAPA: VIEWMODEL (lógica)
// QUÉ HACE: lógica de la pantalla "Base de datos": ejecutar comandos SQL
//           escritos a mano y mostrar el resultado.
// USA:
//   - src/models/database.js → ejecutarSQL() corre el comando en SQLite
//   - citasVM (src/viewmodels/useCitasViewModel.js, llega desde App.js → BaseDatosView)
//       → recargar() para que las demás pantallas vean los cambios
// LO USA:
//   - src/views/BaseDatosView.js
// =====================================================================

import { useState } from 'react';
import { ejecutarSQL } from '../models/database';

// Comandos de ejemplo (los botones de atajo de la pantalla)
export const ejemplos = [
  'SELECT * FROM pacientes',
  'SELECT * FROM citas ORDER BY fecha, hora',
  "UPDATE citas SET estado = 'confirmada' WHERE id = 2",
  'DELETE FROM citas WHERE id = 2',
];

export default function useBaseDatosViewModel(citasVM) {
  const [comando, setComando] = useState(ejemplos[0]);
  const [filas, setFilas] = useState([]);    // resultado de un SELECT
  const [mensaje, setMensaje] = useState(''); // "Se modificaron N filas"
  const [error, setError] = useState('');     // error de SQLite si el comando está mal

  // → Envía el comando a src/models/database.js y guarda el resultado.
  // try/catch atrapa el error si el SQL está mal escrito, para que la app no se cierre.
  function ejecutar() {
    setError('');
    setMensaje('');
    setFilas([]);
    try {
      const resultado = ejecutarSQL(comando);
      if (resultado.filas) {
        setFilas(resultado.filas);
        setMensaje(resultado.filas.length + ' fila(s) encontradas.');
      } else {
        setMensaje('Listo: se modificaron ' + resultado.cambios + ' fila(s).');
        citasVM.recargar(); // → useCitasViewModel.js vuelve a leer la BD
      }
    } catch (e) {
      setError(e.message);
    }
  }

  return { comando, setComando, filas, mensaje, error, ejecutar };
}
