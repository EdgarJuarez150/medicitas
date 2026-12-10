// =====================================================================
// ARCHIVO: App.js
// QUÉ HACE: es el inicio de la app. Decide qué pantalla se muestra y
//           conecta todas las pantallas entre sí.
// USA:
//   - src/theme.js                          → tema verde de toda la app
//   - src/viewmodels/useCitasViewModel.js   → citas y pacientes (lee y guarda en la BD)
//   - src/views/*.js                        → las 8 pantallas de la app
// CÓMO FUNCIONA:
//   App.js guarda en useState quién entró (usuario) y en qué pantalla está.
//   A cada pantalla le manda por props los datos (citasVM, usuario, ids) y
//   funciones como alRegresar o alEditar. Cuando la pantalla las llama,
//   App.js cambia "pantalla" y se dibuja la nueva.
// =====================================================================

import { useState } from 'react';
import { Platform } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { tema } from './src/theme';
import useCitasViewModel from './src/viewmodels/useCitasViewModel';
import LoginView from './src/views/LoginView';
import InicioView from './src/views/InicioView';
import DetalleView from './src/views/DetalleView';
import FormCitaView from './src/views/FormCitaView';
import PacientesView from './src/views/PacientesView';
import FormPacienteView from './src/views/FormPacienteView';
import UbicacionView from './src/views/UbicacionView';
import BaseDatosView from './src/views/BaseDatosView';

// Solo en la versión web: Edge agrega su propio ojo a las contraseñas y quedaban dos.
// Esto oculta el de Edge para que solo quede el de la app.
if (Platform.OS === 'web') {
  const estilo = document.createElement('style');
  estilo.textContent = 'input::-ms-reveal, input::-ms-clear { display: none; }';
  document.head.appendChild(estilo);
}

export default function App() {
  // Estado de la navegación
  const [usuario, setUsuario] = useState(null);       // quién entró (null = nadie, se ve el login)
  const [pantalla, setPantalla] = useState('inicio'); // pantalla actual
  const [citaId, setCitaId] = useState(null);         // cita abierta (null = nueva)
  const [pacienteId, setPacienteId] = useState(null); // paciente abierto (null = nuevo)

  // IMPORTANTE: se crea UNA sola vez aquí y se pasa a todas las pantallas,
  // así todas ven las mismas citas y pacientes (vienen de src/models/database.js)
  const citasVM = useCitasViewModel();

  // ---------------- Funciones que cambian de pantalla ----------------
  // Las pantallas las reciben por props y las llaman al tocar un botón.

  // ← InicioView (diálogo "¿Cerrar sesión?"): borra el usuario y vuelve al login
  function salir() {
    setUsuario(null);
    setPantalla('inicio');
  }

  // ← InicioView (tocar una cita): guarda cuál cita y abre el detalle
  function abrirCita(id) {
    setCitaId(id);
    setPantalla('detalle');
  }

  // ← InicioView (botón Nueva cita): abre el formulario vacío
  function nuevaCita() {
    setCitaId(null);
    setPantalla('formulario');
  }

  // ← FormCitaView: si se estaba editando regresa al detalle; si era nueva, al inicio
  function cerrarFormulario() {
    setPantalla(citaId ? 'detalle' : 'inicio');
  }

  // ← DetalleView ("Sí, cancelar"): primero sale del detalle y luego borra la cita
  // (en ese orden para que el detalle no intente dibujar una cita que ya no existe)
  function cancelarCita() {
    setPantalla('inicio');
    citasVM.eliminarCita(citaId); // → useCitasViewModel.js → BD
  }

  // ← PacientesView (tocar paciente / botón Nuevo paciente)
  function abrirPaciente(id) {
    setPacienteId(id);
    setPantalla('formPaciente');
  }

  // ← FormPacienteView ("Sí, eliminar"): regresa a la lista y borra al paciente
  function eliminarPaciente() {
    setPantalla('pacientes');
    citasVM.eliminarPaciente(pacienteId); // → useCitasViewModel.js → BD
  }

  const irA = (nombre) => () => setPantalla(nombre); // atajo: irA('inicio') regresa una función

  // ---------------- Decide qué pantalla se dibuja ----------------
  let contenido;

  if (usuario === null) {
    // Sin sesión: login. Cuando entra, useLoginViewModel.js llama a setUsuario(usuario)
    contenido = <LoginView alEntrar={setUsuario} />;
  } else if (pantalla === 'detalle') {
    contenido = (
      <DetalleView
        citaId={citaId}
        citasVM={citasVM}
        usuario={usuario}
        alRegresar={irA('inicio')}
        alEditar={irA('formulario')}
        alCancelar={cancelarCita}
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
    contenido = <FormPacienteView pacienteId={pacienteId} citasVM={citasVM} alRegresar={irA('pacientes')} alEliminar={eliminarPaciente} />;
  } else if (pantalla === 'ubicacion') {
    contenido = <UbicacionView alRegresar={irA('inicio')} />;
  } else if (pantalla === 'baseDatos') {
    contenido = <BaseDatosView citasVM={citasVM} alRegresar={irA('inicio')} />;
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
        alBaseDatos={irA('baseDatos')}
      />
    );
  }

  // PaperProvider aplica el tema verde (src/theme.js) y "settings" le dice a Paper
  // que use los íconos de @expo/vector-icons (sin esto se ven cuadritos)
  return (
    <PaperProvider theme={tema} settings={{ icon: (props) => <MaterialCommunityIcons {...props} /> }}>
      {contenido}
    </PaperProvider>
  );
}
