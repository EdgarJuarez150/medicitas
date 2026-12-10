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

if (Platform.OS === 'web') {
  const estilo = document.createElement('style');
  estilo.textContent = 'input::-ms-reveal, input::-ms-clear { display: none; }';
  document.head.appendChild(estilo);
}

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [pantalla, setPantalla] = useState('inicio');
  const [citaId, setCitaId] = useState(null);
  const [pacienteId, setPacienteId] = useState(null);

  const citasVM = useCitasViewModel();

  function salir() {
    setUsuario(null);
    setPantalla('inicio');
  }

  function abrirCita(id) {
    setCitaId(id);
    setPantalla('detalle');
  }

  function nuevaCita() {
    setCitaId(null);
    setPantalla('formulario');
  }

  function cerrarFormulario() {
    setPantalla(citaId ? 'detalle' : 'inicio');
  }

  function cancelarCita() {
    setPantalla('inicio');
    citasVM.eliminarCita(citaId);
  }

  function abrirPaciente(id) {
    setPacienteId(id);
    setPantalla('formPaciente');
  }

  function eliminarPaciente() {
    setPantalla('pacientes');
    citasVM.eliminarPaciente(pacienteId);
  }

  const irA = (nombre) => () => setPantalla(nombre);

  let contenido;

  if (usuario === null) {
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

  return (
    <PaperProvider theme={tema} settings={{ icon: (props) => <MaterialCommunityIcons {...props} /> }}>
      {contenido}
    </PaperProvider>
  );
}
