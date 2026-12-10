// =====================================================================
// ARCHIVO: src/views/DetalleView.tsx
// CAPA: VISTA (lo que se ve)
// QUÉ HACE: muestra el detalle de una cita y, para recepción, los botones
//           de contacto, de estado, editar y cancelar.
// USA:
//   - src/viewmodels/useDetalleViewModel.ts  → reglas de estado y cancelar
//   - src/viewmodels/useContactoViewModel.ts → Llamar y WhatsApp
//   - src/components/Encabezado.tsx     → flecha de regresar y título
//   - src/components/EtiquetaEstado.tsx → etiqueta de color del estado
//   - src/models/Cita.ts     → fechaBonita()
//   - src/models/Paciente.ts → formatoTelefono()
//   - src/theme.ts           → colores
// RECIBE DE App.tsx (props):
//   - citaId  → id de la cita que se tocó en src/views/InicioView.tsx
//   - citasVM → citas y pacientes (src/viewmodels/useCitasViewModel.ts)
//   - usuario → para saber si es recepción o doctor
//   - alRegresar → App.tsx regresa a Inicio · alEditar → App.tsx abre FormCitaView
// =====================================================================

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
  // → Busca la cita y su paciente en useCitasViewModel.ts
  const cita = props.citasVM.buscarCita(props.citaId);
  const paciente = cita ? props.citasVM.buscarPaciente(cita.pacienteId) : null;

  const vm = useDetalleViewModel(props.citasVM, cita);   // → estados y cancelar
  const contacto = useContactoViewModel(paciente, cita); // → Llamar y WhatsApp

  // Si la cita o el paciente ya se borraron no se dibuja nada.
  // (Va después de los hooks porque React pide llamarlos siempre en el mismo orden.)
  if (!cita || !paciente) return null;

  const esRecepcion = props.usuario.rol === 'recepcion';

  // "Sí, cancelar": si la BD borró la cita, regresa a Inicio (→ App.tsx)
  function confirmarCancelacion() {
    if (vm.cancelar()) props.alRegresar();
  }

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <Encabezado titulo="Detalle de cita" alRegresar={props.alRegresar} />

      {/* Tarjeta con los datos de la cita y del paciente */}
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

      {/* Mensajes del resultado (recordatorio programado, permiso negado, error de la BD) */}
      {vm.aviso !== '' && <Text style={styles.ok}>{vm.aviso}</Text>}
      {vm.error !== '' && <Text style={styles.error}>{vm.error}</Text>}
      {contacto.aviso !== '' && <Text style={styles.error} onPress={contacto.cerrarAviso}>{contacto.aviso}</Text>}

      {!esRecepcion ? (
        <Text style={styles.aviso}>Modo consulta: no puedes modificar esta cita.</Text>
      ) : (
        <View style={{ gap: 10 }}>
          {/* Contactar al paciente → src/viewmodels/useContactoViewModel.ts */}
          <View style={styles.fila}>
            <Button mode="contained-tonal" icon="phone" style={styles.mitad} onPress={contacto.llamar}>Llamar</Button>
            <Button mode="contained-tonal" icon="whatsapp" style={styles.mitad} onPress={contacto.enviarWhatsApp}>WhatsApp</Button>
          </View>

          {vm.terminada ? (
            // Cita terminada: solo se puede corregir el estado (regresarla a pendiente)
            <Button mode="outlined" icon="undo" onPress={() => vm.cambiarEstado('pendiente')}>Corregir: regresar a pendiente</Button>
          ) : (
            <>
              {/* Confirmar programa el recordatorio (pide permiso de notificaciones) */}
              {cita.estado === 'confirmada' ? (
                <Button mode="outlined" icon="undo" onPress={() => vm.cambiarEstado('pendiente')}>Marcar como pendiente</Button>
              ) : (
                <Button mode="contained" icon="check" onPress={() => vm.cambiarEstado('confirmada')}>Confirmar cita</Button>
              )}

              {/* Solo cuando ya llegó el día de la cita */}
              {vm.yaLlego && (
                <View style={styles.fila}>
                  <Button mode="contained" icon="account-check" style={styles.mitad} onPress={() => vm.cambiarEstado('atendida')}>Atendida</Button>
                  <Button mode="outlined" icon="account-cancel" textColor={colores.rojo} style={styles.mitad} onPress={() => vm.cambiarEstado('no_asistio')}>No asistió</Button>
                </View>
              )}

              {/* → App.tsx abre src/views/FormCitaView.tsx con esta cita para editarla */}
              <Button mode="outlined" icon="pencil" onPress={props.alEditar}>Editar cita</Button>
              <Button mode="outlined" icon="close" textColor={colores.rojo} onPress={() => vm.setVerCancelar(true)}>Cancelar cita</Button>
            </>
          )}
        </View>
      )}

      {/* Diálogo de cancelar. "Sí, cancelar" → useDetalleViewModel.ts → useCitasViewModel.ts → BD */}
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
