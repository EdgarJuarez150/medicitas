import { supabase } from './supabase';
import { Usuario, aCorreo } from './Usuario';
import { Cita, Estado } from './Cita';
import { Paciente } from './Paciente';
import { Doctor } from './Doctor';

export function traducirError(error: { message?: string; code?: string } | null): string {
  if (!error) return '';
  const m = error.message ?? '';
  if (m.includes('Failed to fetch') || m.includes('Network request failed')) return 'Sin conexión a internet.';
  if (error.code === 'P0001') return m;
  if (m.includes('citas_doctor_id_fecha_hora_key')) return 'Ese horario ya está ocupado para ese doctor.';
  if (m.includes('pacientes_telefono_key')) return 'Ya existe un paciente con ese teléfono.';
  if (error.code === '23514') return 'Los datos no son válidos.';
  if (error.code === '42501') return 'No tienes permiso para hacer esto.';
  if (m.includes('Invalid login credentials')) return 'Usuario o contraseña incorrectos.';
  if (m.toLowerCase().includes('banned')) return 'Esta cuenta está desactivada. Habla con el administrador.';
  if (m.includes('Email not confirmed')) return 'Confirma tu correo antes de entrar (revisa tu bandeja).';
  if (m.includes('Password should be')) return 'La contraseña debe tener al menos 6 caracteres.';
  return 'Ocurrió un error: ' + m;
}

const hhmm = (h: string) => h.slice(0, 5);

export async function iniciarSesion(usuario: string, contrasena: string): Promise<string> {
  const { error } = await supabase.auth.signInWithPassword({ email: aCorreo(usuario), password: contrasena });
  return traducirError(error);
}

export async function cerrarSesion(): Promise<void> {
  await supabase.auth.signOut();
}

const CAMPOS_PERFIL = 'id, nombre, correo, usuario, rol, debe_cambiar, activo';

export async function leerPerfil(id: string): Promise<Usuario | null> {
  const { data, error } = await supabase.from('perfiles').select(CAMPOS_PERFIL).eq('id', id).maybeSingle();
  if (error) throw new Error(traducirError(error) + ' (' + (error.message ?? '') + ')');
  return data as Usuario | null;
}

export async function cambiarContrasena(correo: string, actual: string, nueva: string): Promise<string> {
  const comprobacion = await supabase.auth.signInWithPassword({ email: correo, password: actual });
  if (comprobacion.error) return 'La contraseña actual no es correcta.';
  const { error } = await supabase.auth.updateUser({ password: nueva });
  if (error) return traducirError(error);
  await supabase.rpc('ya_cambie_contrasena');
  return '';
}

export async function leerPerfiles(): Promise<Usuario[]> {
  const { data, error } = await supabase.from('perfiles').select(CAMPOS_PERFIL).order('nombre');
  if (error) throw new Error(traducirError(error));
  return data as Usuario[];
}

export async function actualizarNombre(id: string, nombre: string): Promise<string> {
  const { error } = await supabase.from('perfiles').update({ nombre }).eq('id', id);
  return traducirError(error);
}

async function administrar(cuerpo: Record<string, unknown>): Promise<string> {
  const { data, error } = await supabase.functions.invoke('administrar-usuarios', { body: cuerpo });
  if (error) {
    const respuesta = (error as { context?: { status?: number; json?: () => Promise<any> } }).context;
    const codigo = respuesta?.status;
    if (codigo === 404) return 'No existe la función "administrar-usuarios" en Supabase (PASOS.md, paso 5). Revisa que el nombre sea exacto.';
    if (codigo === 401) return 'Supabase rechazó la llamada (401). En Edge Functions → administrar-usuarios → Details, desactiva "Verify JWT" y guarda (PASOS.md, paso 5).';
    try {
      const cuerpoError = await respuesta?.json?.();
      if (cuerpoError?.error) return String(cuerpoError.error);
      if (cuerpoError?.msg || cuerpoError?.message) return String(cuerpoError.msg ?? cuerpoError.message) + (codigo ? ' (' + codigo + ')' : '');
    } catch {  }
    return 'Error al llamar a la función administrar-usuarios' + (codigo ? ' (código ' + codigo + ')' : '') + ': ' + error.message;
  }
  return (data as { error?: string } | null)?.error ?? '';
}

export type NuevaCuenta = {
  nombre: string; usuario: string; rol: 'recepcion' | 'doctor'; contrasena: string;
  especialidad?: string; hora_inicio?: string; hora_fin?: string; dias?: string;
};

export const crearCuenta = (c: NuevaCuenta) => administrar({ accion: 'crear', ...c });
export const restablecerContrasena = (id: string, contrasena: string) => administrar({ accion: 'restablecer', id, contrasena });
export const activarCuenta = (id: string, activo: boolean) => administrar({ accion: 'activar', id, activo });
export const eliminarCuenta = (id: string) => administrar({ accion: 'eliminar', id });

export async function leerCitas(): Promise<Cita[]> {
  const { data, error } = await supabase.from('citas').select('*').order('fecha').order('hora');
  if (error) throw new Error(traducirError(error));
  return (data as Cita[]).map((c) => ({ ...c, hora: hhmm(c.hora) }));
}

export async function leerPacientes(): Promise<Paciente[]> {
  const { data, error } = await supabase.from('pacientes').select('id, nombre, telefono').order('nombre');
  if (error) throw new Error(traducirError(error));
  return data as Paciente[];
}

export async function leerDoctores(): Promise<Doctor[]> {
  const { data, error } = await supabase.from('doctores').select('*').order('nombre');
  if (error) throw new Error(traducirError(error));
  return (data as Doctor[]).map((d) => ({ ...d, hora_inicio: hhmm(d.hora_inicio), hora_fin: hhmm(d.hora_fin) }));
}

export type NuevaCita = Pick<Cita, 'paciente_id' | 'doctor_id' | 'fecha' | 'hora' | 'motivo'>;
export type NuevoPaciente = Pick<Paciente, 'nombre' | 'telefono'>;
export type DatosDoctor = Pick<Doctor, 'nombre' | 'especialidad' | 'hora_inicio' | 'hora_fin' | 'dias'>;

export async function insertarCita(c: NuevaCita): Promise<string> {
  const { error } = await supabase.from('citas').insert({ ...c, estado: 'pendiente' });
  return traducirError(error);
}

export async function actualizarCita(id: number, cambios: Partial<NuevaCita> & { estado?: Estado }): Promise<string> {
  const { error } = await supabase.from('citas').update(cambios).eq('id', id);
  return traducirError(error);
}

export async function borrarCita(id: number): Promise<string> {
  const { error } = await supabase.from('citas').delete().eq('id', id);
  return traducirError(error);
}

export async function insertarPaciente(p: NuevoPaciente): Promise<{ error: string; paciente: Paciente | null }> {
  const { data, error } = await supabase.from('pacientes').insert(p).select('id, nombre, telefono').single();
  return { error: traducirError(error), paciente: data as Paciente | null };
}

export async function actualizarPaciente(id: number, p: NuevoPaciente): Promise<string> {
  const { error } = await supabase.from('pacientes').update(p).eq('id', id);
  return traducirError(error);
}

export async function borrarPaciente(id: number): Promise<string> {
  const { error } = await supabase.from('pacientes').delete().eq('id', id);
  return traducirError(error);
}

export async function actualizarDoctor(id: number, d: DatosDoctor): Promise<string> {
  const { error } = await supabase.from('doctores').update(d).eq('id', id);
  return traducirError(error);
}

export async function marcarAsistencia(citaId: number, estado: 'atendida' | 'no_asistio'): Promise<string> {
  const { error } = await supabase.rpc('marcar_asistencia', { p_cita: citaId, p_estado: estado });
  return traducirError(error);
}

export function escucharCambios(alCambiar: () => void): () => void {
  const canal = supabase
    .channel('cambios-medicitas')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'citas' }, alCambiar)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'pacientes' }, alCambiar)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'doctores' }, alCambiar)
    .subscribe();
  return () => { supabase.removeChannel(canal); };
}
