import { useEffect, useState } from 'react';
import { supabase } from '../models/supabase';
import { leerPerfil, cerrarSesion } from '../models/database';
import { Usuario } from '../models/Usuario';

export default function useSesionViewModel() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorPerfil, setErrorPerfil] = useState('');

  useEffect(() => {
    async function cargarPerfil(idUsuario: string | undefined) {
      try {
        const perfil = idUsuario ? await leerPerfil(idUsuario) : null;
        setUsuario(perfil);
        setErrorPerfil(idUsuario && !perfil ? 'La cuenta existe pero no tiene perfil en la tabla perfiles.' : '');
      } catch (e) {
        setUsuario(null);
        setErrorPerfil(e instanceof Error ? e.message : String(e));
      }
      setCargando(false);
    }

    supabase.auth.getSession().then(({ data }) => cargarPerfil(data.session?.user.id));

    const { data } = supabase.auth.onAuthStateChange((_evento, sesion) => {
      setTimeout(() => cargarPerfil(sesion?.user.id), 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function salir(): Promise<void> {
    await cerrarSesion();
  }

  async function recargarPerfil(): Promise<void> {
    if (!usuario) return;
    try { setUsuario(await leerPerfil(usuario.id)); } catch (e) { setErrorPerfil(e instanceof Error ? e.message : String(e)); }
  }

  return { usuario, cargando, errorPerfil, salir, recargarPerfil };
}
