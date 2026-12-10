import { ScrollView, StyleSheet } from 'react-native';
import { Text, TextInput, Button, Dialog, Portal } from 'react-native-paper';
import useCambiarContrasenaViewModel from '../viewmodels/useCambiarContrasenaViewModel';
import Encabezado from '../components/Encabezado';
import { colores } from '../theme';
import { Usuario } from '../models/Usuario';

interface Props {
  usuario: Usuario;
  alRegresar: () => void;
  obligatorio?: boolean;
  alSalir?: () => void;
}

export default function CambiarContrasenaView(props: Props) {
  const vm = useCambiarContrasenaViewModel(props.usuario);

  const campos: [string, string, (t: string) => void][] = [
    ['Contraseña actual', vm.actual, vm.cambiarActual],
    ['Contraseña nueva', vm.nueva, vm.cambiarNueva],
    ['Confirmar contraseña nueva', vm.confirmar, vm.cambiarConfirmar],
  ];

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <Encabezado titulo="Cambiar contraseña" alRegresar={props.obligatorio ? undefined : props.alRegresar} />
      <Text style={styles.ayuda}>Usuario: {props.usuario.usuario}</Text>

      {props.obligatorio && (
        <Text style={styles.aviso}>
          Bienvenido(a), {props.usuario.nombre}. Por seguridad, cambia la contraseña que te dio el administrador antes de continuar.
        </Text>
      )}

      {campos.map(([etiqueta, valor, alCambiar], i) => (
        <TextInput
          key={etiqueta}
          mode="outlined"
          label={etiqueta}
          value={valor}
          onChangeText={alCambiar}
          secureTextEntry={!vm.verContrasenas}
          autoCapitalize="none"
          left={<TextInput.Icon icon="lock-outline" />}
          right={i === 0 ? (
            <TextInput.Icon
              icon={vm.verContrasenas ? 'eye-off-outline' : 'eye-outline'}
              onPress={() => vm.setVerContrasenas(!vm.verContrasenas)}
            />
          ) : undefined}
          style={styles.input}
        />
      ))}

      <Text style={styles.nota}>Mínimo {vm.minimo} caracteres y diferente a la actual.</Text>
      <Text style={styles.error}>{vm.error}</Text>

      <Button mode="contained" onPress={vm.guardar} loading={vm.cargando} disabled={vm.cargando}>
        Guardar contraseña
      </Button>
      {props.obligatorio && <Button mode="text" onPress={props.alSalir}>Cerrar sesión</Button>}

      <Portal>
        <Dialog visible={vm.listo} dismissable={false}>
          <Dialog.Title>¡Listo!</Dialog.Title>
          <Dialog.Content>
            <Text>Tu contraseña se cambió. Úsala la próxima vez que inicies sesión.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={props.alRegresar}>Aceptar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { backgroundColor: colores.blanco },
  contenedor: { padding: 24, paddingTop: 50, paddingBottom: 40, gap: 12 },
  ayuda: { color: colores.textoGris, marginLeft: 12 },
  aviso: { backgroundColor: colores.verdeClaro, color: colores.verde, padding: 12, borderRadius: 10 },
  input: { backgroundColor: colores.gris },
  nota: { fontSize: 12, color: colores.textoGris },
  error: { color: colores.rojo },
});
