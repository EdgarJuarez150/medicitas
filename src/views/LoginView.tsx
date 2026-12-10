// =====================================================================
// ARCHIVO: src/views/LoginView.tsx
// CAPA: VISTA (lo que se ve)
// QUÉ HACE: pantalla de inicio de sesión (correo, contraseña y botón Entrar).
// USA:
//   - src/viewmodels/useLoginViewModel.ts → toda la lógica del login
//     (que cifra con src/models/Usuario.ts y busca en src/models/database.ts)
//   - src/theme.ts                        → colores
// LA MUESTRA:
//   - App.tsx cuando no hay usuario (usuario === null).
//     App.tsx le manda "alEntrar" (setUsuario) para saber quién entró.
// =====================================================================

import { View, StyleSheet } from 'react-native';
import { Text, TextInput, Button } from 'react-native-paper';
import useLoginViewModel from '../viewmodels/useLoginViewModel';
import { colores } from '../theme';
import { Usuario } from '../models/Usuario';

interface Props {
  alEntrar: (usuario: Usuario) => void; // setUsuario de App.tsx
}

export default function LoginView(props: Props) {
  // → Crea el ViewModel y le pasa la función de App.tsx para avisar cuando alguien entre
  const vm = useLoginViewModel(props.alEntrar);

  return (
    <View style={styles.contenedor}>
      <Text style={styles.logo}>MediCitas</Text>
      <Text style={styles.subtitulo}>Inicia sesión para continuar</Text>

      {/* Campo de correo: lo que se escribe se guarda en vm.correo */}
      <Text style={styles.etiqueta}>Correo electrónico</Text>
      <TextInput
        mode="outlined"
        placeholder="correo@medicitas.com"
        value={vm.correo}
        onChangeText={vm.setCorreo}
        autoCapitalize="none"
        keyboardType="email-address"
        left={<TextInput.Icon icon="email-outline" />}
        style={styles.input}
      />

      {/* Campo de contraseña con el ojo para verla u ocultarla */}
      <Text style={styles.etiqueta}>Contraseña</Text>
      <TextInput
        mode="outlined"
        placeholder="Contraseña"
        value={vm.contrasena}
        onChangeText={vm.setContrasena}
        secureTextEntry={!vm.verContrasena} // true = muestra puntitos
        autoCapitalize="none"
        left={<TextInput.Icon icon="lock-outline" />}
        right={
          <TextInput.Icon
            icon={vm.verContrasena ? 'eye-off-outline' : 'eye-outline'}
            onPress={() => vm.setVerContrasena(!vm.verContrasena)}
          />
        }
        style={styles.input}
      />

      <Text style={styles.error}>{vm.error}</Text>

      {/* → Llama a entrar() de useLoginViewModel.ts, que cifra la contraseña y la busca en la BD.
          "loading" muestra un círculo girando mientras revisa. */}
      <Button mode="contained" onPress={vm.entrar} loading={vm.cargando} disabled={vm.cargando}>
        Entrar
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colores.blanco, padding: 24, paddingTop: 80 },
  logo: { fontSize: 32, fontWeight: 'bold', color: colores.verde },
  subtitulo: { fontSize: 15, color: colores.textoGris, marginBottom: 10 },
  etiqueta: { fontWeight: 'bold', marginTop: 16, marginBottom: 6 },
  input: { backgroundColor: colores.gris },
  error: { color: colores.rojo, marginVertical: 10 },
});
