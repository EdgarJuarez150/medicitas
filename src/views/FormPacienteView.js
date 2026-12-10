// =====================================================================
// ARCHIVO: src/views/FormPacienteView.js
// CAPA: VISTA (lo que se ve)
// QUÉ HACE: formulario de "Nuevo paciente" y "Editar paciente", con el
//           botón para eliminarlo.
// USA:
//   - src/viewmodels/useFormPacienteViewModel.js → toda la lógica del formulario
//   - src/theme.js → colores
// RECIBE DE App.js (props):
//   - pacienteId → null si es nuevo, o el id del paciente tocado en PacientesView
//   - citasVM    → src/viewmodels/useCitasViewModel.js (se le pasa al ViewModel)
//   - alRegresar → App.js regresa a src/views/PacientesView.js
//   - alEliminar → App.js (eliminarPaciente) → useCitasViewModel.js lo borra de la BD
// =====================================================================

import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, TextInput, Button, IconButton, Dialog, Portal } from 'react-native-paper';
import useFormPacienteViewModel from '../viewmodels/useFormPacienteViewModel';
import { colores } from '../theme';

export default function FormPacienteView(props) {
  // → Crea el ViewModel con los pacientes de App.js y el paciente a editar (o null)
  const vm = useFormPacienteViewModel(props.citasVM, props.pacienteId);

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <View style={styles.encabezado}>
        <IconButton icon="chevron-left" onPress={props.alRegresar} />
        <Text style={styles.titulo}>{vm.editando ? 'Editar paciente' : 'Nuevo paciente'}</Text>
      </View>
      <Text style={styles.ayuda}>Solo se necesita nombre y teléfono.</Text>

      {/* Campos del paciente (el teléfono solo acepta números, lo controla el ViewModel) */}
      <Text style={styles.etiqueta}>Nombre completo</Text>
      <TextInput mode="outlined" placeholder="Ej. Juan Pérez García" value={vm.nombre} onChangeText={vm.cambiarNombre} style={styles.input} />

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

      {/* → guardar() valida con src/models/Paciente.js y guarda con useCitasViewModel.js */}
      <Button mode="contained" onPress={vm.guardar}>
        {vm.editando ? 'Guardar cambios' : 'Guardar paciente'}
      </Button>

      {/* El botón de eliminar solo aparece al editar */}
      {vm.editando && (
        <Button mode="outlined" icon="delete" textColor={colores.rojo} style={{ marginTop: 10 }} onPress={() => vm.setVerEliminar(true)}>
          Eliminar paciente
        </Button>
      )}

      <Portal>
        {/* Diálogo "¡Listo!": Aceptar → App.js regresa a la lista de pacientes */}
        <Dialog visible={vm.listo} dismissable={false}>
          <Dialog.Title>¡Listo!</Dialog.Title>
          <Dialog.Content>
            <Text>Los datos del paciente se guardaron correctamente.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={props.alRegresar}>Aceptar</Button>
          </Dialog.Actions>
        </Dialog>

        {/* Diálogo de eliminar: avisa cuántas citas se borrarán también */}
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
            <Button textColor={colores.rojo} onPress={props.alEliminar}>Sí, eliminar</Button>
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
  error: { color: colores.rojo, marginVertical: 10 },
});
