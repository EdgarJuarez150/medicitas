import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, Button, Dialog, Portal } from 'react-native-paper';
import useDetalleViewModel from '../viewmodels/useDetalleViewModel';
import useContactoViewModel from '../viewmodels/useContactoViewModel';
import { CitasVM } from '../viewmodels/useCitasViewModel';
import Encabezado from '../components/Encabezado';
import EtiquetaEstado from '../components/EtiquetaEstado';
import { fechaBonita } from '../models/Cita';
import { formatoTelefono } from '../models/Paciente';
import { Usuario } from '../models/Usuario';
import { colores } from '../theme';

interface Props {
  citaId: number | null;
  citasVM: CitasVM;
  usuario: Usuario;
  alRegresar: () => void;
  alEditar: () => void;
}

const fechaHoraCorta = (iso: string) => new Date(iso).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });

export default function DetalleView(props: Props) {
  const { citasVM, usuario } = props;
  const cita = citasVM.buscarCita(props.citaId);
  const paciente = cita ? citasVM.buscarPaciente(cita.paciente_id) : undefined;
  const doctor = cita ? citasVM.buscarDoctor(cita.doctor_id) : undefined;
  const vm = useDetalleViewModel(citasVM, cita, usuario.rol);
  const contacto = useContactoViewModel(paciente, cita);

  if (!cita) return null;
  const esRecepcion = usuario.rol === 'recepcion';

  async function confirmarCancelacion() {
    if (await vm.cancelar()) props.alRegresar();
  }

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <Encabezado titulo="Detalle de cita" alRegresar={props.alRegresar} />

      <View style={styles.tarjeta}>
        <Text style={styles.paciente}>{paciente?.nombre ?? 'Paciente'}</Text>
        {paciente && <Text style={styles.gris}>Tel. {formatoTelefono(paciente.telefono)}</Text>}
        <EtiquetaEstado estado={cita.estado} />
        <Text style={styles.etiqueta}>Doctor</Text>
        <Text style={styles.dato}>{doctor ? doctor.nombre + ' · ' + doctor.especialidad : '—'}</Text>
        <Text style={styles.etiqueta}>Fecha y hora</Text>
        <Text style={styles.dato}>{fechaBonita(cita.fecha)} · {cita.hora}</Text>
        <Text style={styles.etiqueta}>Motivo</Text>
        <Text style={styles.dato}>{cita.motivo}</Text>
        <Text style={styles.auditoria}>
          Creada: {fechaHoraCorta(cita.creado_en)} · Última modificación: {fechaHoraCorta(cita.actualizado_en)}
        </Text>
      </View>

      {vm.aviso !== '' && <Text style={styles.ok}>{vm.aviso}</Text>}
      {vm.error !== '' && <Text style={styles.error}>{vm.error}</Text>}
      {contacto.aviso !== '' && <Text style={styles.error} onPress={contacto.cerrarAviso}>{contacto.aviso}</Text>}

      {esRecepcion && (
        <View style={{ gap: 10 }}>
          <View style={styles.fila}>
            <Button mode="contained-tonal" icon="phone" style={styles.mitad} onPress={contacto.llamar}>Llamar</Button>
            <Button mode="contained-tonal" icon="whatsapp" style={styles.mitad} onPress={contacto.enviarWhatsApp}>WhatsApp</Button>
          </View>

          {vm.terminada ? (
            <Button mode="outlined" icon="undo" disabled={vm.trabajando} onPress={() => vm.cambiarEstado('pendiente')}>Corregir: regresar a pendiente</Button>
          ) : (
            <>
              {cita.estado === 'confirmada' ? (
                <Button mode="outlined" icon="undo" disabled={vm.trabajando} onPress={() => vm.cambiarEstado('pendiente')}>Marcar como pendiente</Button>
              ) : (
                <Button mode="contained" icon="check" disabled={vm.trabajando} onPress={() => vm.cambiarEstado('confirmada')}>Confirmar cita</Button>
              )}
              {vm.yaLlego && (
                <View style={styles.fila}>
                  <Button mode="contained" icon="account-check" style={styles.mitad} disabled={vm.trabajando} onPress={() => vm.cambiarEstado('atendida')}>Atendida</Button>
                  <Button mode="outlined" icon="account-cancel" textColor={colores.rojo} style={styles.mitad} disabled={vm.trabajando} onPress={() => vm.cambiarEstado('no_asistio')}>No asistió</Button>
                </View>
              )}
              <Button mode="outlined" icon="pencil" onPress={props.alEditar}>Editar cita</Button>
              <Button mode="outlined" icon="close" textColor={colores.rojo} onPress={() => vm.setVerCancelar(true)}>Cancelar cita</Button>
            </>
          )}
        </View>
      )}

      {usuario.rol === 'doctor' && (
        vm.yaLlego ? (
          <View style={styles.fila}>
            <Button mode="contained" icon="account-check" style={styles.mitad} disabled={vm.trabajando} onPress={() => vm.cambiarEstado('atendida')}>Atendida</Button>
            <Button mode="outlined" icon="account-cancel" textColor={colores.rojo} style={styles.mitad} disabled={vm.trabajando} onPress={() => vm.cambiarEstado('no_asistio')}>No asistió</Button>
          </View>
        ) : (
          <Text style={styles.aviso}>Podrás marcar la asistencia el día de la cita.</Text>
        )
      )}

      <Portal>
        <Dialog visible={vm.verCancelar} onDismiss={() => vm.setVerCancelar(false)}>
          <Dialog.Title>¿Cancelar esta cita?</Dialog.Title>
          <Dialog.Content><Text>La cita se eliminará y el horario quedará libre.</Text></Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => vm.setVerCancelar(false)}>No, volver</Button>
            <Button textColor={colores.rojo} onPress={confirmarCancelacion}>Sí</Button>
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
  gris: { color: colores.textoGris, marginBottom: 8 },
  etiqueta: { color: colores.textoGris, fontSize: 12, marginTop: 10 },
  dato: { fontWeight: 'bold' },
  auditoria: { color: colores.textoGris, fontSize: 11, marginTop: 14 },
  fila: { flexDirection: 'row', gap: 10 },
  mitad: { flex: 1 },
  ok: { backgroundColor: colores.verdeClaro, color: colores.verde, borderRadius: 10, padding: 12, marginBottom: 12 },
  error: { color: colores.rojo, textAlign: 'center', marginBottom: 12 },
  aviso: { backgroundColor: colores.verdeClaro, color: colores.verde, borderRadius: 10, padding: 14 },
});
