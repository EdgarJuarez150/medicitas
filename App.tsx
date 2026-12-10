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

if (Platform.OS === 'web') {
  const documento = (globalThis as any).document;
  const estilo = documento.createElement('style');
  estilo.textContent = 'input::-ms-reveal, input::-ms-clear { display: none; }';
  documento.head.appendChild(estilo);
}

type Pantalla = 'inicio' | 'detalle' | 'formulario' | 'pacientes' | 'formPaciente' | 'ubicacion' | 'contrasena';

export default function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [pantalla, setPantalla] = useState<Pantalla>('inicio');
  const [citaId, setCitaId] = useState<number | null>(null);
  const [pacienteId, setPacienteId] = useState<number | null>(null);

  const citasVM = useCitasViewModel();

  function salir(): void {
    setUsuario(null);
    setPantalla('inicio');
  }

  function abrirCita(id: number): void {
    setCitaId(id);
    setPantalla('detalle');
  }

  function nuevaCita(): void {
    setCitaId(null);
    setPantalla('formulario');
  }

  function cerrarFormulario(): void {
    setPantalla(citaId ? 'detalle' : 'inicio');
  }

  function abrirPaciente(id: number | null): void {
    setPacienteId(id);
    setPantalla('formPaciente');
  }

  const irA = (nombre: Pantalla) => () => setPantalla(nombre);

  let contenido: React.ReactNode;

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

  return (
    <PaperProvider theme={tema} settings={{ icon: (props: any) => <MaterialCommunityIcons {...props} /> }}>
      {contenido}
    </PaperProvider>
  );
}
