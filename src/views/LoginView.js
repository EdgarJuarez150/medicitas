import { View, StyleSheet } from 'react-native';
import { Text, TextInput, Button } from 'react-native-paper';
import useLoginViewModel from '../viewmodels/useLoginViewModel';
import { colores } from '../theme';

export default function LoginView(props) {
  const vm = useLoginViewModel(props.alEntrar);

  return (
    <View style={styles.contenedor}>
      <Text style={styles.logo}>MediCitas</Text>
      <Text style={styles.subtitulo}>Inicia sesión para continuar</Text>

      <Text style={styles.etiqueta}>Correo electrónico</Text>
      <TextInput
        mode="outlined"
        placeholder="correo@medicitas.com"
        value={vm.correo}
        onChangeText={vm.setCorreo}
        autoCapitalize="none"
        left={<TextInput.Icon icon="email-outline" />}
        style={styles.input}
      />

      <Text style={styles.etiqueta}>Contraseña</Text>
      <TextInput
        mode="outlined"
        placeholder="Contraseña"
        value={vm.contrasena}
        onChangeText={vm.setContrasena}
        secureTextEntry={!vm.verContrasena}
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

      <Button mode="contained" onPress={vm.entrar}>Entrar</Button>

      <Text style={styles.prueba}>
        Usuarios de prueba:{'\n'}
        recepcion@medicitas.com / recepcion123{'\n'}
        doctor@medicitas.com / doctor123
      </Text>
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
  prueba: { marginTop: 30, fontSize: 12, color: colores.textoGris },
});
