// =====================================================================
// ARCHIVO: src/views/FormPacienteView.tsx
// CAPA: VISTA (lo que se ve)
// QUÉ HACE: formulario de "Nuevo paciente" y "Editar paciente". Al editar
//           muestra el historial de citas y el botón para eliminarlo.
// USA:
//   - src/viewmodels/useFormPacienteViewModel.ts → lógica, historial y eliminar
//   - src/components/Encabezado.tsx     → flecha de regresar y título
//   - src/components/EtiquetaEstado.tsx → estado de cada cita del historial
//   - src/models/Cita.ts → fechaBonita()
//   - src/theme.ts       → colores
// RECIBE DE App.tsx (props):
//   - pacienteId → null si es nuevo, o el id del paciente tocado en PacientesView
//   - citasVM    → src/viewmodels/useCitasViewModel.ts (se le pasa al ViewModel)
//   - alRegresar → App.tsx regresa a src/views/PacientesView.tsx
// =====================================================================

import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, TextInput, Button, Dialog, Portal } from 'react-native-paper';
import useFormPacienteViewModel from '../viewmodels/useFormPacienteViewModel';
import Encabezado from '../components/Encabezado';
import EtiquetaEstado from '../components/EtiquetaEstado';
import { fechaBonita, Cita } from '../models/Cita';
import { CitasVM } from '../viewmodels/useCitasViewModel';
import { colores } from '../theme';

// Lista de citas del historial (se usa dos veces: próximas y anteriores)
function ListaCitas({ titulo, citas }: { titulo: string; citas: Cita[] }) {
  return (
    <View style={styles.seccion}>
      <Text style={styles.etiqueta}>{titulo} · {citas.length}</Text>
      {citas.length === 0 && <Text style={styles.vacio}>Sin citas.</Text>}
      {citas.map((c) => (
        <View key={c.id} style={styles.cita}>
          <View style={{ flex: 1 }}>
            <Text style={styles.citaFecha}>{fechaBonita(c.fecha)} · {c.hora}</Text>
            <Text style={styles.citaMotivo}>{c.motivo}</Text>
          </View>
          <EtiquetaEstado estado={c.estado} />
        </View>
      ))}
    </View>
  );
}

interface Props {
  pacienteId: number | null; // null = paciente nuevo
  citasVM: CitasVM;
  alRegresar: () => void;
}

export default function FormPacienteView(props: Props) {
  // → Crea el ViewModel con los pacientes de App.tsx y el paciente a editar (o null)
  const vm = useFormPacienteViewModel(props.citasVM, props.pacienteId);

  // "Sí, eliminar": si la BD lo borró, regresa a la lista (→ App.tsx)
  function confirmarEliminar() {
    if (vm.eliminar()) props.alRegresar();
  }

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <Encabezado titulo={vm.editando ? 'Editar paciente' : 'Nuevo paciente'} alRegresar={props.alRegresar} />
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

      {/* → guardar() valida con src/models/Paciente.ts y guarda con useCitasViewModel.ts → BD */}
      <Button mode="contained" onPress={vm.guardar}>
        {vm.editando ? 'Guardar cambios' : 'Guardar paciente'}
      </Button>

      {/* Solo al editar: historial de citas y botón de eliminar */}
      {vm.editando && (
        <>
          <ListaCitas titulo="Próximas citas" citas={vm.proximas} />
          <ListaCitas titulo="Citas anteriores" citas={vm.anteriores} />
          <Button mode="outlined" icon="delete" textColor={colores.rojo} style={{ marginTop: 20 }} onPress={() => vm.setVerEliminar(true)}>
            Eliminar paciente
          </Button>
        </>
      )}

      <Portal>
        {/* Diálogo "¡Listo!": Aceptar → App.tsx regresa a la lista de pacientes */}
        <Dialog visible={vm.listo} dismissable={false}>
          <Dialog.Title>¡Listo!</Dialog.Title>
          <Dialog.Content>
            <Text>Los datos del paciente se guardaron correctamente.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={props.alRegresar}>Aceptar</Button>
          </Dialog.Actions>
        </Dialog>

        {/* Diálogo de eliminar: avisa cuántas citas se borrarán también (ON DELETE CASCADE) */}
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
            <Button textColor={colores.rojo} onPress={confirmarEliminar}>Sí, eliminar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { backgroundColor: colores.blanco },
  contenedor: { padding: 24, paddingTop: 50, paddingBottom: 40 },
  ayuda: { color: colores.textoGris, marginLeft: 12 },
  etiqueta: { fontWeight: 'bold', marginTop: 16, marginBottom: 6 },
  input: { backgroundColor: colores.gris },
  error: { color: colores.rojo, marginVertical: 10 },
  seccion: { marginTop: 10 },
  vacio: { color: colores.textoGris, fontSize: 13 },
  cita: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: colores.grisBorde, borderRadius: 10, padding: 12, marginBottom: 8 },
  citaFecha: { fontWeight: 'bold', fontSize: 13 },
  citaMotivo: { color: colores.textoGris, fontSize: 12 },
});
