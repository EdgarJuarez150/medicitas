import { ScrollView, StyleSheet } from 'react-native';
import { Text, TextInput, Button } from 'react-native-paper';
import useLoginViewModel from '../viewmodels/useLoginViewModel';
import { colores } from '../theme';

export default function LoginView() {
  const vm = useLoginViewModel();

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <Text style={styles.logo}>MediCitas</Text>
      <Text style={styles.subtitulo}>Inicia sesión para continuar</Text>

      <Text style={styles.etiqueta}>Usuario</Text>
      <TextInput
        mode="outlined" placeholder="Ej. lmendez" value={vm.usuario} onChangeText={vm.setUsuario}
        autoCapitalize="none" autoCorrect={false}
        left={<TextInput.Icon icon="account-outline" />} style={styles.input}
      />

      <Text style={styles.etiqueta}>Contraseña</Text>
      <TextInput
        mode="outlined" placeholder="Contraseña" value={vm.contrasena} onChangeText={vm.setContrasena}
        secureTextEntry={!vm.verContrasena} autoCapitalize="none"
        left={<TextInput.Icon icon="lock-outline" />}
        right={<TextInput.Icon icon={vm.verContrasena ? 'eye-off-outline' : 'eye-outline'} onPress={() => vm.setVerContrasena(!vm.verContrasena)} />}
        style={styles.input}
      />

      <Text style={styles.error}>{vm.error}</Text>

      <Button mode="contained" onPress={vm.entrar} loading={vm.cargando} disabled={vm.cargando}>Entrar</Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { backgroundColor: colores.blanco },
  contenedor: { padding: 24, paddingTop: 80 },
  logo: { fontSize: 32, fontWeight: 'bold', color: colores.verde },
  subtitulo: { fontSize: 15, color: colores.textoGris, marginBottom: 10 },
  etiqueta: { fontWeight: 'bold', marginTop: 16, marginBottom: 6 },
  input: { backgroundColor: colores.gris },
  error: { color: colores.rojo, marginVertical: 10 },
});
