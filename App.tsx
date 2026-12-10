import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { PaperProvider, Text, ActivityIndicator, Button } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { tema, colores } from './src/theme';
import { configurado } from './src/models/supabase';
import useSesionViewModel from './src/viewmodels/useSesionViewModel';
import useCitasViewModel from './src/viewmodels/useCitasViewModel';
import useUsuariosViewModel from './src/viewmodels/useUsuariosViewModel';
import LoginView from './src/views/LoginView';
import InicioView from './src/views/InicioView';
import DetalleView from './src/views/DetalleView';
import FormCitaView from './src/views/FormCitaView';
import PacientesView from './src/views/PacientesView';
import FormPacienteView from './src/views/FormPacienteView';
import UsuariosView from './src/views/UsuariosView';
import FormUsuarioView from './src/views/FormUsuarioView';
import UbicacionView from './src/views/UbicacionView';
import CambiarContrasenaView from './src/views/CambiarContrasenaView';

type Pantalla =
  | 'inicio' | 'detalle' | 'formulario' | 'pacientes' | 'formPaciente' | 'formCuenta'
  | 'ubicacion' | 'contrasena';

export default function App() {
  const sesion = useSesionViewModel();
  const citasVM = useCitasViewModel(sesion.usuario);
  const usuariosVM = useUsuariosViewModel(sesion.usuario?.rol === 'admin');

  const [pantalla, setPantalla] = useState<Pantalla>('inicio');
  const [citaId, setCitaId] = useState<number | null>(null);
  const [pacienteId, setPacienteId] = useState<number | null>(null);
  const [cuentaId, setCuentaId] = useState<string | null>(null);

  const irA = (nombre: Pantalla) => () => setPantalla(nombre);
  const abrirCita = (id: number) => { setCitaId(id); setPantalla('detalle'); };
  const nuevaCita = () => { setCitaId(null); setPantalla('formulario'); };
  const abrirPaciente = (id: number | null) => { setPacienteId(id); setPantalla('formPaciente'); };
  const abrirCuenta = (id: string | null) => { setCuentaId(id); setPantalla('formCuenta'); };
  const salir = async () => { setPantalla('inicio'); await sesion.salir(); };

  const usuario = sesion.usuario;
  let contenido: React.ReactNode;

  if (!configurado) {
    contenido = (
      <View style={styles.centro}>
        <Text style={styles.titulo}>Falta configurar Supabase</Text>
        <Text style={styles.texto}>Crea el archivo .env (copia .env.example) con tu URL y tu anon key, y vuelve a correr npx expo start -c.</Text>
      </View>
    );
  } else if (sesion.cargando) {
    contenido = <View style={styles.centro}><ActivityIndicator size="large" /></View>;
  } else if (sesion.errorPerfil !== '') {
    contenido = (
      <View style={styles.centro}>
        <Text style={styles.titulo}>No se pudo abrir tu cuenta</Text>
        <Text style={styles.texto}>{sesion.errorPerfil}</Text>
        <Button mode="outlined" onPress={salir} style={{ marginTop: 20 }}>Cerrar sesión</Button>
      </View>
    );
  } else if (!usuario) {
    contenido = <LoginView />;
  } else if (usuario.rol === 'sin_acceso' || !usuario.activo) {
    contenido = (
      <View style={styles.centro}>
        <Text style={styles.titulo}>Tu cuenta no tiene acceso</Text>
        <Text style={styles.texto}>Habla con el administrador de la clínica.</Text>
        <Button mode="outlined" onPress={salir} style={{ marginTop: 20 }}>Cerrar sesión</Button>
      </View>
    );
  } else if (usuario.debe_cambiar) {
    contenido = <CambiarContrasenaView usuario={usuario} obligatorio alRegresar={sesion.recargarPerfil} alSalir={salir} />;
  } else if (usuario.rol === 'admin') {
    if (pantalla === 'formCuenta') {
      contenido = <FormUsuarioView cuentaId={cuentaId} usuariosVM={usuariosVM} citasVM={citasVM} alRegresar={irA('inicio')} />;
    } else if (pantalla === 'contrasena') {
      contenido = <CambiarContrasenaView usuario={usuario} alRegresar={irA('inicio')} />;
    } else {
      contenido = <UsuariosView usuario={usuario} usuariosVM={usuariosVM} citasVM={citasVM} alAbrirCuenta={abrirCuenta} alCambiarContrasena={irA('contrasena')} alSalir={salir} />;
    }
  } else {
    if (pantalla === 'detalle') {
      contenido = <DetalleView citaId={citaId} citasVM={citasVM} usuario={usuario} alRegresar={irA('inicio')} alEditar={irA('formulario')} />;
    } else if (pantalla === 'formulario') {
      const cerrar = () => setPantalla(citaId ? 'detalle' : 'inicio');
      contenido = <FormCitaView citaId={citaId} citasVM={citasVM} alRegresar={cerrar} alTerminar={cerrar} />;
    } else if (pantalla === 'pacientes') {
      contenido = <PacientesView citasVM={citasVM} alRegresar={irA('inicio')} alAbrirPaciente={abrirPaciente} alNuevoPaciente={() => abrirPaciente(null)} />;
    } else if (pantalla === 'formPaciente') {
      contenido = <FormPacienteView pacienteId={pacienteId} citasVM={citasVM} alRegresar={irA('pacientes')} />;
    } else if (pantalla === 'ubicacion') {
      contenido = <UbicacionView alRegresar={irA('inicio')} />;
    } else if (pantalla === 'contrasena') {
      contenido = <CambiarContrasenaView usuario={usuario} alRegresar={irA('inicio')} />;
    } else {
      contenido = (
        <InicioView usuario={usuario} citasVM={citasVM} alSalir={salir} alAbrirCita={abrirCita}
          alNuevaCita={nuevaCita} alPacientes={irA('pacientes')}
          alUbicacion={irA('ubicacion')} alCambiarContrasena={irA('contrasena')} />
      );
    }
  }

  return (
    <PaperProvider theme={tema} settings={{ icon: (props: any) => <MaterialCommunityIcons {...props} /> }}>
      {contenido}
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30, backgroundColor: colores.blanco },
  titulo: { fontSize: 20, fontWeight: 'bold', color: colores.verde, marginBottom: 10 },
  texto: { textAlign: 'center', color: colores.textoGris },
});
