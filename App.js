import { useState } from 'react';
import { Platform } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { tema } from './src/theme';
import LoginView from './src/views/LoginView';
import InicioView from './src/views/InicioView';

if (Platform.OS === 'web') {
  const estilo = document.createElement('style');
  estilo.textContent = 'input::-ms-reveal, input::-ms-clear { display: none; }';
  document.head.appendChild(estilo);
}

export default function App() {
  const [usuario, setUsuario] = useState(null);

  return (
    <PaperProvider theme={tema} settings={{ icon: (props) => <MaterialCommunityIcons {...props} /> }}>
      {usuario === null ? (
        <LoginView alEntrar={setUsuario} />
      ) : (
        <InicioView usuario={usuario} alSalir={() => setUsuario(null)} />
      )}
    </PaperProvider>
  );
}
