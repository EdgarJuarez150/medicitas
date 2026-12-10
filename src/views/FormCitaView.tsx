// =====================================================================
// ARCHIVO: src/views/FormCitaView.tsx
// CAPA: VISTA (lo que se ve)
// QUÉ HACE: formulario de "Nueva cita" y "Editar cita": paciente, fecha,
//           horarios, motivo y el diálogo para registrar un paciente nuevo.
// USA:
//   - src/viewmodels/useFormCitaViewModel.ts → toda la lógica del formulario
//   - src/components/Encabezado.tsx → flecha de regresar y título
//   - src/models/Cita.ts → horarios (botones de hora) y fechaBonita()
//   - src/theme.ts       → colores
// RECIBE DE App.tsx (props):
//   - citaId  → null si es nueva, o el id de la cita a editar (viene de DetalleView)
//   - citasVM → src/viewmodels/useCitasViewModel.ts (se le pasa al ViewModel)
//   - alRegresar, alTerminar → App.tsx (cerrarFormulario) regresa a Inicio o al Detalle
// =====================================================================

import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text, TextInput, Button, IconButton, Dialog, Portal } from 'react-native-paper';
import useFormCitaViewModel from '../viewmodels/useFormCitaViewModel';
import Encabezado from '../components/Encabezado';
import { horarios, fechaBonita } from '../models/Cita';
import { colores } from '../theme';
import { CitasVM } from '../viewmodels/useCitasViewModel';

interface Props {
  citaId: number | null; // null = cita nueva
  citasVM: CitasVM;
  alRegresar: () => void;
  alTerminar: () => void;
}

export default function FormCitaView(props: Props) {
  // → Crea el ViewModel con las citas de App.tsx y la cita a editar (o null)
  const vm = useFormCitaViewModel(props.citasVM, props.citaId);

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <Encabezado titulo={vm.editando ? 'Editar cita' : 'Nueva cita'} alRegresar={props.alRegresar} />

      {/* PACIENTE: si ya hay uno elegido se muestra con una X para quitarlo;
          si no, se muestra el buscador con sugerencias y el enlace para registrar uno nuevo */}
      <Text style={styles.etiqueta}>Paciente</Text>
      {vm.paciente ? (
        <View style={styles.elegido}>
          <Text style={{ fontWeight: 'bold', flex: 1 }}>{vm.paciente.nombre}</Text>
          <IconButton icon="close" size={18} onPress={vm.quitarPaciente} />
        </View>
      ) : (
        <View>
          <TextInput
            mode="outlined"
            placeholder="Buscar paciente por nombre..."
            value={vm.busqueda}
            onChangeText={vm.setBusqueda}
            left={<TextInput.Icon icon="magnify" />}
            style={styles.input}
          />
          {vm.sugerencias.map((p) => (
            <Pressable key={p.id} style={styles.sugerencia} onPress={() => vm.elegirPaciente(p)}>
              <Text>{p.nombre}</Text>
            </Pressable>
          ))}
          <Pressable onPress={vm.abrirNuevoPaciente}>
            <Text style={styles.enlace}>+ Registrar nuevo paciente</Text>
          </Pressable>
        </View>
      )}

      {/* FECHA: la flecha izquierda se desactiva para no ir a días pasados */}
      <Text style={styles.etiqueta}>Fecha</Text>
      <View style={styles.selector}>
        <IconButton icon="chevron-left" disabled={!vm.puedeRetroceder} onPress={() => vm.cambiarFecha(-1)} />
        <Text style={{ fontWeight: 'bold' }}>{fechaBonita(vm.fecha)}</Text>
        <IconButton icon="chevron-right" onPress={() => vm.cambiarFecha(1)} />
      </View>

      {/* HORARIOS: un botón por cada hora de src/models/Cita.ts.
          Se ven grises y no se pueden tocar si ya pasaron (hoy) o si otra cita los ocupa
          (vm.noDisponible → useFormCitaViewModel.ts → useCitasViewModel.ts) */}
      <Text style={styles.etiqueta}>Horario</Text>
      <View style={styles.rejilla}>
        {horarios.map((h) => {
          const ocupado = vm.noDisponible(h);
          const elegido = vm.hora === h;
          return (
            <Pressable
              key={h}
              disabled={ocupado}
              onPress={() => vm.elegirHora(h)}
              style={[styles.horario, elegido && styles.horarioElegido, ocupado && styles.horarioOcupado]}
            >
              <Text style={[styles.horaTexto, elegido && { color: colores.blanco }, ocupado && styles.horaOcupada]}>
                {h}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.nota}>Los horarios en gris ya están ocupados o ya pasaron.</Text>

      {/* MOTIVO */}
      <Text style={styles.etiqueta}>Motivo de consulta</Text>
      <TextInput mode="outlined" placeholder="Ej. Consulta general" value={vm.motivo} onChangeText={vm.setMotivo} style={styles.input} />

      <Text style={styles.error}>{vm.error}</Text>

      {/* → guardar() de useFormCitaViewModel.ts → useCitasViewModel.ts → BD.
          Si la BD rechaza la cita (UNIQUE fecha+hora), el error sale en rojo arriba. */}
      <Button mode="contained" onPress={vm.guardar}>
        {vm.editando ? 'Guardar cambios' : 'Guardar cita'}
      </Button>

      <Portal>
        {/* Diálogo "Nuevo paciente": Guardar → vm.registrarPaciente (valida con src/models/Paciente.ts) */}
        <Dialog visible={vm.verNuevoPaciente} onDismiss={() => vm.setVerNuevoPaciente(false)}>
          <Dialog.Title>Nuevo paciente</Dialog.Title>
          <Dialog.Content>
            <TextInput mode="outlined" label="Nombre completo" value={vm.nuevoNombre} onChangeText={vm.setNuevoNombre} />
            <TextInput
              mode="outlined"
              label="Teléfono (10 dígitos)"
              value={vm.nuevoTelefono}
              onChangeText={vm.cambiarNuevoTelefono}
              keyboardType="phone-pad"
              style={{ marginTop: 10 }}
            />
            <Text style={styles.error}>{vm.errorPaciente}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => vm.setVerNuevoPaciente(false)}>Cancelar</Button>
            <Button onPress={vm.registrarPaciente}>Guardar</Button>
          </Dialog.Actions>
        </Dialog>

        {/* Diálogo "¡Listo!": Aceptar → App.tsx (cerrarFormulario) */}
        <Dialog visible={vm.listo} dismissable={false}>
          <Dialog.Title>¡Listo!</Dialog.Title>
          <Dialog.Content>
            <Text>La cita se guardó correctamente.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={props.alTerminar}>Aceptar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { backgroundColor: colores.blanco },
  contenedor: { padding: 24, paddingTop: 50, paddingBottom: 40 },
  etiqueta: { fontWeight: 'bold', marginTop: 16, marginBottom: 6 },
  input: { backgroundColor: colores.gris },
  elegido: { flexDirection: 'row', alignItems: 'center', backgroundColor: colores.gris, borderRadius: 10, paddingLeft: 12 },
  sugerencia: { padding: 12, borderBottomWidth: 1, borderBottomColor: colores.grisBorde },
  enlace: { color: colores.verde, fontWeight: 'bold', marginTop: 10 },
  selector: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colores.gris, borderRadius: 10 },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  horario: { width: '22%', paddingVertical: 10, borderRadius: 8, borderWidth: 1.5, borderColor: colores.verde, alignItems: 'center' },
  horarioElegido: { backgroundColor: colores.verde },
  horarioOcupado: { backgroundColor: colores.gris, borderColor: colores.gris },
  horaTexto: { color: colores.verde, fontWeight: 'bold' },
  horaOcupada: { color: colores.textoGris, textDecorationLine: 'line-through', fontWeight: 'normal' },
  nota: { fontSize: 12, color: colores.textoGris, marginTop: 6 },
  error: { color: colores.rojo, marginVertical: 10 },
});
