import { useState } from 'react';
import { validarCuenta, CONTRASENA_GENERICA } from '../models/Usuario';
import { validarHorario, listaDias } from '../models/Doctor';
import * as bd from '../models/database';
import { CitasVM } from './useCitasViewModel';
import { UsuariosVM } from './useUsuariosViewModel';

export default function useFormUsuarioViewModel(usuariosVM: UsuariosVM, citasVM: CitasVM, cuentaId: string | null) {
  const original = usuariosVM.buscarCuenta(cuentaId);
  const doctor = citasVM.doctores.find((d) => d.perfil_id === cuentaId);
  const editando = original !== undefined;

  const [nombre, setNombre] = useState(original?.nombre ?? '');
  const [usuario, setUsuario] = useState(original?.usuario ?? '');
  const [rol, setRol] = useState<'recepcion' | 'doctor'>(original?.rol === 'recepcion' ? 'recepcion' : 'doctor');
  const [contrasena, setContrasena] = useState(CONTRASENA_GENERICA);

  const [especialidad, setEspecialidad] = useState(doctor?.especialidad ?? 'Medicina general');
  const [inicio, setInicio] = useState(doctor?.hora_inicio ?? '09:00');
  const [fin, setFin] = useState(doctor?.hora_fin ?? '18:00');
  const [dias, setDias] = useState<number[]>(doctor ? listaDias(doctor.dias) : [1, 2, 3, 4, 5, 6]);

  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState('');
  const [verRestablecer, setVerRestablecer] = useState(false);
  const [verEliminar, setVerEliminar] = useState(false);

  const esDoctor = rol === 'doctor';

  function alternarDia(d: number): void {
    setDias(dias.includes(d) ? dias.filter((x) => x !== d) : [...dias, d].sort());
  }

  function validar(): string {
    if (!editando) {
      const m = validarCuenta(nombre, usuario, contrasena);
      if (m !== '') return m;
    } else if (nombre.trim().length < 3) return 'Escribe el nombre completo.';
    return esDoctor ? validarHorario(inicio, fin, dias) : '';
  }

  async function guardar(): Promise<void> {
    const mensaje = validar();
    if (mensaje !== '') return setError(mensaje);
    setError('');
    setGuardando(true);
    const horario = {
      especialidad: especialidad.trim() || 'Medicina general',
      hora_inicio: inicio, hora_fin: fin, dias: dias.join(','),
    };

    let errorBD: string;
    if (!original) {
      errorBD = await bd.crearCuenta({
        nombre: nombre.trim(), usuario, rol, contrasena,
        ...(esDoctor ? horario : {}),
      });
    } else {
      errorBD = await bd.actualizarNombre(original.id, nombre.trim());
      if (errorBD === '' && doctor) errorBD = await citasVM.editarDoctor(doctor.id, { nombre: nombre.trim(), ...horario });
    }
    setGuardando(false);
    if (errorBD !== '') return setError(errorBD);

    await Promise.all([usuariosVM.recargar(), citasVM.recargar()]);
    setAviso(editando
      ? 'Los cambios se guardaron.'
      : `Cuenta creada.\n\nUsuario: ${usuario}\nContraseña: ${contrasena}\n\nAl entrar por primera vez se le pedirá cambiarla.`);
  }

  async function restablecer(): Promise<void> {
    setVerRestablecer(false);
    if (!original) return;
    setGuardando(true);
    const errorBD = await bd.restablecerContrasena(original.id, contrasena);
    setGuardando(false);
    if (errorBD !== '') return setError(errorBD);
    await usuariosVM.recargar();
    setAviso(`Contraseña restablecida a: ${contrasena}\n\nAl entrar se le pedirá cambiarla.`);
  }

  async function alternarActivo(): Promise<void> {
    if (!original) return;
    setGuardando(true);
    const errorBD = await bd.activarCuenta(original.id, !original.activo);
    setGuardando(false);
    if (errorBD !== '') return setError(errorBD);
    await Promise.all([usuariosVM.recargar(), citasVM.recargar()]);
    setAviso(original.activo ? 'La cuenta se desactivó. Ya no podrá iniciar sesión.' : 'La cuenta se activó.');
  }

  async function eliminar(): Promise<void> {
    setVerEliminar(false);
    if (!original) return;
    setGuardando(true);
    const errorBD = await bd.eliminarCuenta(original.id);
    setGuardando(false);
    if (errorBD !== '') return setError(errorBD);
    await Promise.all([usuariosVM.recargar(), citasVM.recargar()]);
    setAviso(esDoctor
      ? 'La cuenta se eliminó. Si el doctor tenía citas, se conservan en el historial con su nombre.'
      : 'La cuenta se eliminó.');
  }

  const cambiarUsuario = (t: string) => setUsuario(t.toLowerCase().replace(/\s/g, ''));

  return {
    editando, original, esDoctor,
    nombre, setNombre, usuario, cambiarUsuario, rol, setRol, contrasena, setContrasena,
    especialidad, setEspecialidad, inicio, setInicio, fin, setFin, dias, alternarDia,
    error, guardando, aviso, guardar,
    verRestablecer, setVerRestablecer, restablecer, alternarActivo,
    verEliminar, setVerEliminar, eliminar,
  };
}
