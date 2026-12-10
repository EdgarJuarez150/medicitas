import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, TextInput, Button, IconButton, Dialog, Portal } from 'react-native-paper';
import useFormPacienteViewModel from '../viewmodels/useFormPacienteViewModel';
import { colores } from '../theme';

// VISTA: formulario para nuevo paciente y para editar paciente
export default function FormPacienteView(props) {
  const vm = useFormPacienteViewModel(props.citasVM, props.pacienteId);

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <View style={styles.encabezado}>
        <IconButton icon="chevron-left" onPress={props.alRegresar} />
        <Text style={styles.titulo}>{vm.editando ? 'Editar paciente' : 'Nuevo paciente'}</Text>
      </View>
      <Text style={styles.ayuda}>Solo se necesita nombre y teléfono.</Text>

      <Text style={styles.etiqueta}>Nombre completo</Text>
      <TextInput
        mode="outlined"
        placeholder="Ej. Juan Pérez García"
        value={vm.nombre}
        onChangeText={vm.cambiarNombre}
        style={styles.input}
      />

      <Text style={styles.etiqueta}>Teléfono</Text>
      <TextInput
        mode="outlined"
        placeholder="Ej. 3511234567"
        value={vm.telefono}
        onChangeText={vm.cambiarTelefono}
        keyboardType="phone-pad"
        style={styles.input}
      />

      <Text style={styles.error}>{vm.error}</Text>

      <Button mode="contained" onPress={vm.guardar}>
        {vm.editando ? 'Guardar cambios' : 'Guardar paciente'}
      </Button>

      {vm.editando && (
        <Button mode="outlined" icon="delete" textColor="#B3261E" style={{ marginTop: 10 }} onPress={() => vm.setVerEliminar(true)}>
          Eliminar paciente
        </Button>
      )}

      <Portal>
        {/* Mensaje de que se guardo */}
        <Dialog visible={vm.listo} dismissable={false}>
          <Dialog.Title>¡Listo!</Dialog.Title>
          <Dialog.Content>
            <Text>Los datos del paciente se guardaron correctamente.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={props.alRegresar}>Aceptar</Button>
          </Dialog.Actions>
        </Dialog>

        {/* Dialogo para confirmar que se quiere eliminar */}
        <Dialog visible={vm.verEliminar} onDismiss={() => vm.setVerEliminar(false)}>
          <Dialog.Title>¿Eliminar este paciente?</Dialog.Title>
          <Dialog.Content>
            <Text>
              {vm.numCitas > 0
                ? 'Este paciente tiene ' + vm.numCitas + ' cita(s). También se eliminarán.'
                : 'El paciente se eliminará de la lista.'}
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => vm.setVerEliminar(false)}>No, volver</Button>
            <Button textColor="#B3261E" onPress={props.alEliminar}>Sí, eliminar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { backgroundColor: colores.blanco },
  contenedor: { padding: 24, paddingTop: 50 },
  encabezado: { flexDirection: 'row', alignItems: 'center' },
  titulo: { fontSize: 22, fontWeight: 'bold', color: colores.verde },
  ayuda: { color: colores.textoGris, marginLeft: 12 },
  etiqueta: { fontWeight: 'bold', marginTop: 16, marginBottom: 6 },
  input: { backgroundColor: colores.gris },
  error: { color: 'red', marginVertical: 10 },
});
