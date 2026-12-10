import { useState } from 'react';
import { ejecutarSQL } from '../models/database';

export const ejemplos = [
  'SELECT * FROM pacientes',
  'SELECT * FROM citas ORDER BY fecha, hora',
  "UPDATE citas SET estado = 'confirmada' WHERE id = 2",
  'DELETE FROM citas WHERE id = 2',
];

export default function useBaseDatosViewModel(citasVM) {
  const [comando, setComando] = useState(ejemplos[0]);
  const [filas, setFilas] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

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
        citasVM.recargar();
      }
    } catch (e) {
      setError(e.message);
    }
  }

  return { comando, setComando, filas, mensaje, error, ejecutar };
}
