import { createClient } from 'npm:@supabase/supabase-js@2';

const DOMINIO = '@medicitas.app';

const cabeceras = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json',
};
const responder = (cuerpo: Record<string, unknown>) => new Response(JSON.stringify(cuerpo), { headers: cabeceras });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cabeceras });

  try {
    const servidor = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

    const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '');
    const { data: sesion } = await servidor.auth.getUser(token);
    if (!sesion.user) return responder({ error: 'Sesión no válida. Vuelve a iniciar sesión.' });
    const { data: quien } = await servidor.from('perfiles').select('rol, activo').eq('id', sesion.user.id).single();
    if (!quien || quien.rol !== 'admin' || !quien.activo) return responder({ error: 'Solo el administrador puede hacer esto.' });

    const b = await req.json();

    if (b.accion === 'crear') {
      if (!/^[a-z0-9._]{3,20}$/.test(b.usuario ?? '')) return responder({ error: 'Usuario: de 3 a 20 letras minúsculas, números, punto o guion bajo.' });
      if (b.usuario === 'admin') return responder({ error: 'Ese nombre de usuario está reservado.' });
      if ((b.nombre ?? '').trim().length < 3) return responder({ error: 'Escribe el nombre completo.' });
      if (!['recepcion', 'doctor'].includes(b.rol)) return responder({ error: 'Rol no válido.' });
      if ((b.contrasena ?? '').length < 8) return responder({ error: 'La contraseña genérica debe tener al menos 8 caracteres.' });

      const correo = b.usuario + DOMINIO;
      const { data, error } = await servidor.auth.admin.createUser({
        email: correo,
        password: b.contrasena,
        email_confirm: true,
        app_metadata: { rol: b.rol },
        user_metadata: { nombre: b.nombre.trim() },
      });
      if (error) {
        return responder({ error: error.message.includes('already') ? 'Ese nombre de usuario ya existe.' : 'No se pudo crear la cuenta: ' + error.message });
      }

      const { error: errorRol } = await servidor.from('perfiles')
        .update({ rol: b.rol, nombre: b.nombre.trim() }).eq('id', data.user.id);
      if (errorRol) {
        await servidor.auth.admin.deleteUser(data.user.id);
        return responder({ error: 'No se pudo asignar el rol: ' + errorRol.message });
      }

      if (b.rol === 'doctor') {
        const { error: errorDoctor } = await servidor.from('doctores').insert({
          nombre: b.nombre.trim(), correo, especialidad: b.especialidad || 'Medicina general',
          hora_inicio: b.hora_inicio, hora_fin: b.hora_fin, dias: b.dias, perfil_id: data.user.id,
        });
        if (errorDoctor) {
          await servidor.auth.admin.deleteUser(data.user.id);
          return responder({ error: 'No se pudo guardar el horario del doctor: ' + errorDoctor.message });
        }
      }
      return responder({ ok: true });
    }

    if (b.accion === 'restablecer') {
      if ((b.contrasena ?? '').length < 8) return responder({ error: 'La contraseña genérica debe tener al menos 8 caracteres.' });
      const { error } = await servidor.auth.admin.updateUserById(b.id, { password: b.contrasena });
      if (error) return responder({ error: 'No se pudo restablecer: ' + error.message });
      await servidor.from('perfiles').update({ debe_cambiar: true }).eq('id', b.id);
      return responder({ ok: true });
    }

    if (b.accion === 'activar') {
      if (b.id === sesion.user.id) return responder({ error: 'No puedes desactivar tu propia cuenta.' });
      const { error } = await servidor.auth.admin.updateUserById(b.id, { ban_duration: b.activo ? 'none' : '876000h' });
      if (error) return responder({ error: 'No se pudo cambiar el estado: ' + error.message });
      await servidor.from('perfiles').update({ activo: b.activo }).eq('id', b.id);
      await servidor.from('doctores').update({ activo: b.activo }).eq('perfil_id', b.id);
      return responder({ ok: true });
    }

    if (b.accion === 'eliminar') {
      if (b.id === sesion.user.id) return responder({ error: 'No puedes eliminar tu propia cuenta.' });
      const { data: perfil } = await servidor.from('perfiles').select('rol').eq('id', b.id).single();
      if (!perfil) return responder({ error: 'La cuenta ya no existe.' });
      if (perfil.rol === 'admin') return responder({ error: 'La cuenta del administrador no se puede eliminar.' });

      if (perfil.rol === 'doctor') {
        const { data: doctor } = await servidor.from('doctores').select('id').eq('perfil_id', b.id).maybeSingle();
        if (doctor) {
          const { count } = await servidor.from('citas').select('id', { count: 'exact', head: true }).eq('doctor_id', doctor.id);
          if ((count ?? 0) > 0) await servidor.from('doctores').update({ activo: false }).eq('id', doctor.id);
          else await servidor.from('doctores').delete().eq('id', doctor.id);
        }
      }

      const { error } = await servidor.auth.admin.deleteUser(b.id);
      if (error) return responder({ error: 'No se pudo eliminar la cuenta: ' + error.message });
      return responder({ ok: true });
    }

    return responder({ error: 'Acción no válida.' });
  } catch (e) {
    return responder({ error: 'Error del servidor: ' + (e instanceof Error ? e.message : String(e)) });
  }
});
