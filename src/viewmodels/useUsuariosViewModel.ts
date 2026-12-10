import { useEffect, useState } from 'react';
import { leerPerfiles } from '../models/database';
import { Usuario } from '../models/Usuario';

export default function useUsuariosViewModel(esAdmin: boolean) {
  const [cuentas, setCuentas] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function recargar(): Promise<void> {
    setCargando(true);
    try {
      setCuentas((await leerPerfiles()).filter((c) => c.rol !== 'admin'));
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar las cuentas.');
    }
    setCargando(false);
  }

  useEffect(() => {
    if (esAdmin) recargar();
    else setCuentas([]);
  }, [esAdmin]);

  const buscarCuenta = (id: string | null) => cuentas.find((c) => c.id === id);

  return { cuentas, cargando, error, recargar, buscarCuenta };
}

export type UsuariosVM = ReturnType<typeof useUsuariosViewModel>;
