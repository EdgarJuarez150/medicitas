import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, Button, Dialog, Portal } from 'react-native-paper';
import useDetalleViewModel from '../viewmodels/useDetalleViewModel';
import useContactoViewModel from '../viewmodels/useContactoViewModel';
import Encabezado from '../components/Encabezado';
import EtiquetaEstado from '../components/EtiquetaEstado';
import { fechaBonita } from '../models/Cita';
import { formatoTelefono } from '../models/Paciente';
import { colores } from '../theme';
import { CitasVM } from '../viewmodels/useCitasViewModel';
import { Usuario } from '../models/Usuario';

interface Props {
  citaId: number | null;
  citasVM: CitasVM;
  usuario: Usuario;
  alRegresar: () => void;
  alEditar: () => void;
}

export default function DetalleView(props: Props) {
  const cita = props.citasVM.buscarCita(props.citaId);
  const paciente = cita ? props.citasVM.buscarPaciente(cita.pacienteId) : null;

  const vm = useDetalleViewModel(props.citasVM, cita);
  const contacto = useContactoViewModel(paciente, cita);

  if (!cita || !paciente) return null;

  const esRecepcion = props.usuario.rol === 'recepcion';

  function confirmarCancelacion() {
    if (vm.cancelar()) props.alRegresar();
  }

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <Encabezado titulo="Detalle de cita" alRegresar={props.alRegresar} />

      <View style={styles.tarjeta}>
        <Text style={styles.paciente}>{paciente.nombre}</Text>
        <Text style={styles.telefono}>Tel. {formatoTelefono(paciente.telefono)}</Text>
        <EtiquetaEstado estado={cita.estado} />

        <Text style={styles.etiqueta}>Fecha</Text>
        <Text style={styles.dato}>{fechaBonita(cita.fecha)}</Text>
        <Text style={styles.etiqueta}>Hora</Text>
        <Text style={styles.dato}>{cita.hora}</Text>
        <Text style={styles.etiqueta}>Motivo</Text>
        <Text style={styles.dato}>{cita.motivo}</Text>
      </View>

      {vm.aviso !== '' && <Text style={styles.ok}>{vm.aviso}</Text>}
      {vm.error !== '' && <Text style={styles.error}>{vm.error}</Text>}
      {contacto.aviso !== '' && <Text style={styles.error} onPress={contacto.cerrarAviso}>{contacto.aviso}</Text>}

      {!esRecepcion ? (
        <Text style={styles.aviso}>Modo consulta: no puedes modificar esta cita.</Text>
      ) : (
        <View style={{ gap: 10 }}>
          <View style={styles.fila}>
            <Button mode="contained-tonal" icon="phone" style={styles.mitad} onPress={contacto.llamar}>Llamar</Button>
            <Button mode="contained-tonal" icon="whatsapp" style={styles.mitad} onPress={contacto.enviarWhatsApp}>WhatsApp</Button>
          </View>

          {vm.terminada ? (
            <Button mode="outlined" icon="undo" onPress={() => vm.cambiarEstado('pendiente')}>Corregir: regresar a pendiente</Button>
          ) : (
            <>
              {cita.estado === 'confirmada' ? (
                <Button mode="outlined" icon="undo" onPress={() => vm.cambiarEstado('pendiente')}>Marcar como pendiente</Button>
              ) : (
                <Button mode="contained" icon="check" onPress={() => vm.cambiarEstado('confirmada')}>Confirmar cita</Button>
              )}

              {vm.yaLlego && (
                <View style={styles.fila}>
                  <Button mode="contained" icon="account-check" style={styles.mitad} onPress={() => vm.cambiarEstado('atendida')}>Atendida</Button>
                  <Button mode="outlined" icon="account-cancel" textColor={colores.rojo} style={styles.mitad} onPress={() => vm.cambiarEstado('no_asistio')}>No asistió</Button>
                </View>
              )}

              <Button mode="outlined" icon="pencil" onPress={props.alEditar}>Editar cita</Button>
              <Button mode="outlined" icon="close" textColor={colores.rojo} onPress={() => vm.setVerCancelar(true)}>Cancelar cita</Button>
            </>
          )}
        </View>
      )}

      <Portal>
        <Dialog visible={vm.verCancelar} onDismiss={() => vm.setVerCancelar(false)}>
          <Dialog.Title>¿Cancelar esta cita?</Dialog.Title>
          <Dialog.Content>
            <Text>
              La cita de {paciente.nombre} del {fechaBonita(cita.fecha).toLowerCase()} a las {cita.hora} se
              eliminará y el horario quedará libre.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => vm.setVerCancelar(false)}>No, volver</Button>
            <Button textColor={colores.rojo} onPress={confirmarCancelacion}>Sí, cancelar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { backgroundColor: colores.blanco },
  contenedor: { padding: 24, paddingTop: 50, paddingBottom: 40 },
  tarjeta: { backgroundColor: colores.gris, borderRadius: 12, padding: 16, marginBottom: 16, gap: 2 },
  paciente: { fontSize: 18, fontWeight: 'bold' },
  telefono: { color: colores.textoGris, marginBottom: 8 },
  etiqueta: { color: colores.textoGris, fontSize: 12, marginTop: 10 },
  dato: { fontWeight: 'bold' },
  fila: { flexDirection: 'row', gap: 10 },
  mitad: { flex: 1 },
  ok: { backgroundColor: colores.verdeClaro, color: colores.verde, borderRadius: 10, padding: 12, marginBottom: 12 },
  error: { color: colores.rojo, textAlign: 'center', marginBottom: 12 },
  aviso: { backgroundColor: colores.verdeClaro, color: colores.verde, borderRadius: 10, padding: 14 },
});
