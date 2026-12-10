import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text, TextInput, Button, IconButton, Dialog, Portal } from 'react-native-paper';
import useFormCitaViewModel from '../viewmodels/useFormCitaViewModel';
import Encabezado from '../components/Encabezado';
import { fechaBonita } from '../models/Cita';
import { colores } from '../theme';
import { CitasVM } from '../viewmodels/useCitasViewModel';
import Opcion from '../components/Opcion';

interface Props {
  citaId: number | null;
  citasVM: CitasVM;
  alRegresar: () => void;
  alTerminar: () => void;
}

export default function FormCitaView(props: Props) {
  const vm = useFormCitaViewModel(props.citasVM, props.citaId);

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <Encabezado titulo={vm.editando ? 'Editar cita' : 'Nueva cita'} alRegresar={props.alRegresar} />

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

      <Text style={styles.etiqueta}>Doctor</Text>
      <View style={styles.chips}>
        {vm.doctores.map((d) => (
          <Opcion key={d.id} seleccionada={vm.doctor?.id === d.id} onPress={() => vm.elegirDoctor(d.id)}>{d.nombre}</Opcion>
        ))}
      </View>

      <Text style={styles.etiqueta}>Fecha</Text>
      <View style={styles.selector}>
        <IconButton icon="chevron-left" disabled={!vm.puedeRetroceder} onPress={() => vm.cambiarFecha(-1)} />
        <Text style={{ fontWeight: 'bold' }}>{fechaBonita(vm.fecha)}</Text>
        <IconButton icon="chevron-right" onPress={() => vm.cambiarFecha(1)} />
      </View>

      {!vm.atiende && vm.doctor && <Text style={styles.error}>{vm.doctor.nombre} no atiende este día.</Text>}

      <Text style={styles.etiqueta}>Horario</Text>
      <View style={styles.rejilla}>
        {vm.horarios.map((h) => {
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
      <Text style={styles.nota}>Los horarios en gris ya están ocupados para ese doctor o ya pasaron.</Text>

      <Text style={styles.etiqueta}>Motivo de consulta</Text>
      <TextInput mode="outlined" placeholder="Ej. Consulta general" value={vm.motivo} onChangeText={vm.setMotivo} style={styles.input} />

      <Text style={styles.error}>{vm.error}</Text>

      <Button mode="contained" onPress={vm.guardar} loading={vm.guardando} disabled={vm.guardando}>
        {vm.editando ? 'Guardar cambios' : 'Guardar cita'}
      </Button>

      <Portal>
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
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  horario: { width: '22%', paddingVertical: 10, borderRadius: 8, borderWidth: 1.5, borderColor: colores.verde, alignItems: 'center' },
  horarioElegido: { backgroundColor: colores.verde },
  horarioOcupado: { backgroundColor: colores.gris, borderColor: colores.gris },
  horaTexto: { color: colores.verde, fontWeight: 'bold' },
  horaOcupada: { color: colores.textoGris, textDecorationLine: 'line-through', fontWeight: 'normal' },
  nota: { fontSize: 12, color: colores.textoGris, marginTop: 6 },
  error: { color: colores.rojo, marginVertical: 10 },
});
