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

  function nuevoPaciente() {
    setPacienteId(null);
    setPantalla('formPaciente');
  }

  function eliminarPaciente() {
    setPantalla('pacientes');
    citasVM.eliminarPaciente(pacienteId);
  }

  let contenido;
  if (usuario === null) {
    contenido = <LoginView alEntrar={setUsuario} />;
  } else if (pantalla === 'detalle') {
    contenido = (
      <DetalleView
        citaId={citaId}
        citasVM={citasVM}
        usuario={usuario}
        alRegresar={() => setPantalla('inicio')}
        alEditar={() => setPantalla('formulario')}
        alCancelar={cancelarCita}
      />
    );
  } else if (pantalla === 'formulario') {
    contenido = (
      <FormCitaView citaId={citaId} citasVM={citasVM} alRegresar={cerrarFormulario} alTerminar={cerrarFormulario} />
    );
  } else if (pantalla === 'pacientes') {
    contenido = (
      <PacientesView
        citasVM={citasVM}
        alRegresar={() => setPantalla('inicio')}
        alAbrirPaciente={abrirPaciente}
        alNuevoPaciente={nuevoPaciente}
      />
    );
  } else if (pantalla === 'formPaciente') {
    contenido = (
      <FormPacienteView
        pacienteId={pacienteId}
        citasVM={citasVM}
        alRegresar={() => setPantalla('pacientes')}
        alEliminar={eliminarPaciente}
      />
    );
  } else {
    contenido = (
      <InicioView
        usuario={usuario}
        citasVM={citasVM}
        alSalir={salir}
        alAbrirCita={abrirCita}
        alNuevaCita={nuevaCita}
        alPacientes={() => setPantalla('pacientes')}
      />
    );
  }

  return (
    <PaperProvider theme={tema} settings={{ icon: (props) => <MaterialCommunityIcons {...props} /> }}>
      {contenido}
    </PaperProvider>
  );
}
