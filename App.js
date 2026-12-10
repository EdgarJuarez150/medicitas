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

if (Platform.OS === 'web') {
  const estilo = document.createElement('style');
  estilo.textContent = 'input::-ms-reveal, input::-ms-clear { display: none; }';
  document.head.appendChild(estilo);
}

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [pantalla, setPantalla] = useState('inicio');
  const [citaId, setCitaId] = useState(null);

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
      />
    );
  } else if (pantalla === 'formulario') {
    contenido = (
      <FormCitaView citaId={citaId} citasVM={citasVM} alRegresar={cerrarFormulario} alTerminar={cerrarFormulario} />
    );
  } else {
    contenido = (
      <InicioView
        usuario={usuario}
        citasVM={citasVM}
        alSalir={salir}
        alAbrirCita={abrirCita}
        alNuevaCita={nuevaCita}
      />
    );
  }

  return (
    <PaperProvider theme={tema} settings={{ icon: (props) => <MaterialCommunityIcons {...props} /> }}>
      {contenido}
    </PaperProvider>
  );
}
