// =====================================================================
// ARCHIVO: App.tsx
// QUÉ HACE: es el inicio de la app. Decide qué pantalla se muestra y
//           conecta todas las pantallas entre sí.
// USA:
//   - src/theme.ts                          → tema verde de toda la app
//   (Cancelar cita y Eliminar paciente los resuelve cada pantalla con su ViewModel
//    y después llama a alRegresar para volver.)
//   - src/viewmodels/useCitasViewModel.ts   → citas y pacientes (lee y guarda en la BD)
//   - src/views/*.tsx                        → las 8 pantallas de la app
// CÓMO FUNCIONA:
//   App.tsx guarda en useState quién entró (usuario) y en qué pantalla está.
//   A cada pantalla le manda por props los datos (citasVM, usuario, ids) y
//   funciones como alRegresar o alEditar. Cuando la pantalla las llama,
//   App.tsx cambia "pantalla" y se dibuja la nueva.
// =====================================================================

import React, { useState } from 'react';
import { Platform } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { tema } from './src/theme';
import useCitasViewModel from './src/viewmodels/useCitasViewModel';
import { Usuario } from './src/models/Usuario';
import LoginView from './src/views/LoginView';
import InicioView from './src/views/InicioView';
import DetalleView from './src/views/DetalleView';
import FormCitaView from './src/views/FormCitaView';
import PacientesView from './src/views/PacientesView';
import FormPacienteView from './src/views/FormPacienteView';
import UbicacionView from './src/views/UbicacionView';
import CambiarContrasenaView from './src/views/CambiarContrasenaView';

// Solo en la versión web: Edge agrega su propio ojo a las contraseñas y quedaban dos.
// Esto oculta el de Edge para que solo quede el de la app.
if (Platform.OS === 'web') {
  const documento = (globalThis as any).document; // "document" solo existe en la web
  const estilo = documento.createElement('style');
  estilo.textContent = 'input::-ms-reveal, input::-ms-clear { display: none; }';
  documento.head.appendChild(estilo);
}

// Las pantallas que existen. TypeScript no deja escribir otro nombre por error.
type Pantalla = 'inicio' | 'detalle' | 'formulario' | 'pacientes' | 'formPaciente' | 'ubicacion' | 'contrasena';

export default function App() {
  // Estado de la navegación
  const [usuario, setUsuario] = useState<Usuario | null>(null); // quién entró (null = nadie, se ve el login)
  const [pantalla, setPantalla] = useState<Pantalla>('inicio');   // pantalla actual
  const [citaId, setCitaId] = useState<number | null>(null);  // cita abierta (null = nueva)
  const [pacienteId, setPacienteId] = useState<number | null>(null); // paciente abierto (null = nuevo)

  // IMPORTANTE: se crea UNA sola vez aquí y se pasa a todas las pantallas,
  // así todas ven las mismas citas y pacientes (vienen de src/models/database.ts)
  const citasVM = useCitasViewModel();

  // ---------------- Funciones que cambian de pantalla ----------------
  // Las pantallas las reciben por props y las llaman al tocar un botón.

  // ← InicioView (diálogo "¿Cerrar sesión?"): borra el usuario y vuelve al login
  function salir(): void {
    setUsuario(null);
    setPantalla('inicio');
  }

  // ← InicioView (tocar una cita): guarda cuál cita y abre el detalle
  function abrirCita(id: number): void {
    setCitaId(id);
    setPantalla('detalle');
  }

  // ← InicioView (botón Nueva cita): abre el formulario vacío
  function nuevaCita(): void {
    setCitaId(null);
    setPantalla('formulario');
  }

  // ← FormCitaView: si se estaba editando regresa al detalle; si era nueva, al inicio
  function cerrarFormulario(): void {
    setPantalla(citaId ? 'detalle' : 'inicio');
  }

  // ← PacientesView (tocar paciente = su id; botón Nuevo paciente = null)
  function abrirPaciente(id: number | null): void {
    setPacienteId(id);
    setPantalla('formPaciente');
  }

  const irA = (nombre: Pantalla) => () => setPantalla(nombre); // atajo: irA('inicio') regresa una función

  // ---------------- Decide qué pantalla se dibuja ----------------
  let contenido: React.ReactNode;

  if (usuario === null) {
    // Sin sesión: login. Cuando entra, useLoginViewModel.ts llama a setUsuario(usuario)
    // (el usuario viene de la tabla "usuarios" de src/models/database.ts)
    contenido = <LoginView alEntrar={setUsuario} />;
  } else if (pantalla === 'detalle') {
    contenido = (
      <DetalleView
        citaId={citaId}
        citasVM={citasVM}
        usuario={usuario}
        alRegresar={irA('inicio')}
        alEditar={irA('formulario')}
      />
    );
  } else if (pantalla === 'formulario') {
    contenido = <FormCitaView citaId={citaId} citasVM={citasVM} alRegresar={cerrarFormulario} alTerminar={cerrarFormulario} />;
  } else if (pantalla === 'pacientes') {
    contenido = (
      <PacientesView
        citasVM={citasVM}
        alRegresar={irA('inicio')}
        alAbrirPaciente={abrirPaciente}
        alNuevoPaciente={() => abrirPaciente(null)}
      />
    );
  } else if (pantalla === 'formPaciente') {
    contenido = <FormPacienteView pacienteId={pacienteId} citasVM={citasVM} alRegresar={irA('pacientes')} />;
  } else if (pantalla === 'ubicacion') {
    contenido = <UbicacionView alRegresar={irA('inicio')} />;
  } else if (pantalla === 'contrasena') {
    // El usuario que inició sesión cambia SU contraseña
    contenido = <CambiarContrasenaView usuario={usuario} alRegresar={irA('inicio')} />;
  } else {
    contenido = (
      <InicioView
        usuario={usuario}
        citasVM={citasVM}
        alSalir={salir}
        alAbrirCita={abrirCita}
        alNuevaCita={nuevaCita}
        alPacientes={irA('pacientes')}
        alUbicacion={irA('ubicacion')}
        alCambiarContrasena={irA('contrasena')}
      />
    );
  }

  // PaperProvider aplica el tema verde (src/theme.ts) y "settings" le dice a Paper
  // que use los íconos de @expo/vector-icons (sin esto se ven cuadritos).
  // "props: any" porque Paper manda el nombre del ícono como texto libre y
  // MaterialCommunityIcons espera solo nombres de su lista.
  return (
    <PaperProvider theme={tema} settings={{ icon: (props: any) => <MaterialCommunityIcons {...props} /> }}>
      {contenido}
    </PaperProvider>
  );
}
