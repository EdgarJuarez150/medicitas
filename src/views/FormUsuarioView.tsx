import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, TextInput, Button, Dialog, Portal } from 'react-native-paper';
import useFormUsuarioViewModel from '../viewmodels/useFormUsuarioViewModel';
import { UsuariosVM } from '../viewmodels/useUsuariosViewModel';
import { CitasVM } from '../viewmodels/useCitasViewModel';
import Encabezado from '../components/Encabezado';
import { nombresDias } from '../models/Doctor';
import { colores } from '../theme';
import Opcion from '../components/Opcion';

interface Props {
  cuentaId: string | null;
  usuariosVM: UsuariosVM;
  citasVM: CitasVM;
  alRegresar: () => void;
}

export default function FormUsuarioView(props: Props) {
  const vm = useFormUsuarioViewModel(props.usuariosVM, props.citasVM, props.cuentaId);

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <Encabezado titulo={vm.editando ? 'Editar cuenta' : 'Nueva cuenta'} alRegresar={props.alRegresar} />

      <TextInput mode="outlined" label="Nombre completo" value={vm.nombre} onChangeText={vm.setNombre} style={styles.input} />

      {vm.editando ? (
        <Text style={styles.ayuda}>Usuario: @{vm.usuario} · {vm.esDoctor ? 'Doctor' : 'Recepción'}</Text>
      ) : (
        <>
          <TextInput
            mode="outlined" label="Usuario para entrar (ej. lmendez)" value={vm.usuario} onChangeText={vm.cambiarUsuario}
            autoCapitalize="none" autoCorrect={false} style={styles.input}
          />
          <Text style={styles.etiqueta}>Rol</Text>
          <View style={styles.fila}>
            <Opcion seleccionada={vm.rol === 'doctor'} onPress={() => vm.setRol('doctor')}>Doctor</Opcion>
            <Opcion seleccionada={vm.rol === 'recepcion'} onPress={() => vm.setRol('recepcion')}>Recepción</Opcion>
          </View>
        </>
      )}

      <TextInput
        mode="outlined" label={vm.editando ? 'Contraseña genérica (para restablecer)' : 'Contraseña genérica'}
        value={vm.contrasena} onChangeText={vm.setContrasena} autoCapitalize="none" style={styles.input}
      />
      <Text style={styles.ayuda}>Se la das a la persona; al entrar por primera vez la app le pide cambiarla.</Text>

      {vm.esDoctor && (
        <>
          <TextInput mode="outlined" label="Especialidad" value={vm.especialidad} onChangeText={vm.setEspecialidad} style={styles.input} />

          <Text style={styles.etiqueta}>Horario de atención</Text>
          <View style={styles.fila}>
            <TextInput mode="outlined" label="Desde (HH:MM)" value={vm.inicio} onChangeText={vm.setInicio} style={[styles.input, { flex: 1 }]} />
            <TextInput mode="outlined" label="Hasta (HH:MM)" value={vm.fin} onChangeText={vm.setFin} style={[styles.input, { flex: 1 }]} />
          </View>

          <Text style={styles.etiqueta}>Días que atiende</Text>
          <View style={styles.fila}>
            {nombresDias.map((letra, i) => (
              <Opcion key={i} seleccionada={vm.dias.includes(i)} onPress={() => vm.alternarDia(i)} compact>{letra}</Opcion>
            ))}
          </View>
        </>
      )}

      <Text style={styles.error}>{vm.error}</Text>

      <Button mode="contained" onPress={vm.guardar} loading={vm.guardando} disabled={vm.guardando}>
        {vm.editando ? 'Guardar cambios' : 'Crear cuenta'}
      </Button>

      {vm.original && (
        <>
          <Button mode="outlined" icon="lock-reset" onPress={() => vm.setVerRestablecer(true)} disabled={vm.guardando}>
            Restablecer contraseña
          </Button>
          <Button
            mode="outlined" icon={vm.original.activo ? 'account-off' : 'account-check'} disabled={vm.guardando}
            textColor={vm.original.activo ? colores.rojo : colores.verde} onPress={vm.alternarActivo}
          >
            {vm.original.activo ? 'Desactivar cuenta' : 'Activar cuenta'}
          </Button>
          <Button mode="outlined" icon="delete" textColor={colores.rojo} onPress={() => vm.setVerEliminar(true)} disabled={vm.guardando}>
            Eliminar cuenta
          </Button>
        </>
      )}

      <Portal>
        <Dialog visible={vm.aviso !== ''} dismissable={false}>
          <Dialog.Title>¡Listo!</Dialog.Title>
          <Dialog.Content><Text>{vm.aviso}</Text></Dialog.Content>
          <Dialog.Actions><Button onPress={props.alRegresar}>Aceptar</Button></Dialog.Actions>
        </Dialog>
        <Dialog visible={vm.verRestablecer} onDismiss={() => vm.setVerRestablecer(false)}>
          <Dialog.Title>¿Restablecer contraseña?</Dialog.Title>
          <Dialog.Content><Text>Su contraseña será "{vm.contrasena}" y deberá cambiarla al entrar.</Text></Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => vm.setVerRestablecer(false)}>No</Button>
            <Button onPress={vm.restablecer}>Sí, restablecer</Button>
          </Dialog.Actions>
        </Dialog>
        <Dialog visible={vm.verEliminar} onDismiss={() => vm.setVerEliminar(false)}>
          <Dialog.Title>¿Eliminar esta cuenta?</Dialog.Title>
          <Dialog.Content>
            <Text>
              {vm.nombre} ya no podrá entrar y no se puede deshacer.
              {vm.esDoctor ? ' Si tiene citas, se conservan en el historial, pero ya no se le podrán agendar nuevas.' : ''}
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => vm.setVerEliminar(false)}>No, volver</Button>
            <Button textColor={colores.rojo} onPress={vm.eliminar}>Sí, eliminar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { backgroundColor: colores.blanco },
  contenedor: { padding: 24, paddingTop: 50, paddingBottom: 40, gap: 10 },
  input: { backgroundColor: colores.gris },
  etiqueta: { fontWeight: 'bold', marginTop: 6 },
  fila: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  ayuda: { color: colores.textoGris, fontSize: 13 },
  error: { color: colores.rojo },
});
