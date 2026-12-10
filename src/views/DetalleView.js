import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, IconButton, Dialog, Portal } from 'react-native-paper';
import { fechaBonita } from '../models/Cita';
import useContactoViewModel from '../viewmodels/useContactoViewModel';
import { formatoTelefono } from '../models/Paciente';
import { colores } from '../theme';

// VISTA: detalle de una cita
export default function DetalleView(props) {
  const cita = props.citasVM.buscarCita(props.citaId);
  const paciente = cita ? props.citasVM.buscarPaciente(cita.pacienteId) : null;
  const [verCancelar, setVerCancelar] = useState(false);
  const contacto = useContactoViewModel(paciente, cita);

  // Si la cita ya se borro no se dibuja nada
  if (!cita) return null;
  const esRecepcion = props.usuario.rol === 'recepcion';
  const confirmada = cita.estado === 'confirmada';

  return (
    <View style={styles.contenedor}>
      <View style={styles.encabezado}>
        <IconButton icon="chevron-left" onPress={props.alRegresar} />
        <Text style={styles.titulo}>Detalle de cita</Text>
      </View>

      <View style={styles.tarjeta}>
        <Text style={styles.paciente}>{paciente.nombre}</Text>
        <Text style={styles.telefono}>Tel. {formatoTelefono(paciente.telefono)}</Text>
        <Text style={confirmada ? styles.confirmada : styles.pendiente}>
          {confirmada ? 'Confirmada' : 'Pendiente'}
        </Text>

        <Text style={styles.etiqueta}>Fecha</Text>
        <Text style={styles.dato}>{fechaBonita(cita.fecha)}</Text>
        <Text style={styles.etiqueta}>Hora</Text>
        <Text style={styles.dato}>{cita.hora}</Text>
        <Text style={styles.etiqueta}>Motivo</Text>
        <Text style={styles.dato}>{cita.motivo}</Text>
      </View>

      {esRecepcion ? (
        <View style={{ gap: 10 }}>
          {/* Botones para contactar al paciente */}
          <View style={styles.fila}>
            <Button mode="contained-tonal" icon="phone" style={styles.mitad} onPress={contacto.llamar}>
              Llamar
            </Button>
            <Button mode="contained-tonal" icon="whatsapp" style={styles.mitad} onPress={contacto.enviarWhatsApp}>
              WhatsApp
            </Button>
          </View>
          {contacto.aviso ? (
            <Text style={styles.error} onPress={contacto.cerrarAviso}>{contacto.aviso}</Text>
          ) : null}
          <Button mode="contained" icon={confirmada ? 'undo' : 'check'} onPress={() => props.citasVM.cambiarEstado(cita.id)}>
            {confirmada ? 'Marcar como pendiente' : 'Confirmar cita'}
          </Button>
          <Button mode="outlined" icon="pencil" onPress={props.alEditar}>
            Editar cita
          </Button>
          <Button mode="outlined" icon="close" textColor="#B3261E" onPress={() => setVerCancelar(true)}>
            Cancelar cita
          </Button>
        </View>
      ) : (
        <Text style={styles.aviso}>Modo consulta: no puedes modificar esta cita.</Text>
      )}

      {/* Dialogo para confirmar que se quiere cancelar */}
      <Portal>
        <Dialog visible={verCancelar} onDismiss={() => setVerCancelar(false)}>
          <Dialog.Title>¿Cancelar esta cita?</Dialog.Title>
          <Dialog.Content>
            <Text>
              La cita de {paciente.nombre} del {fechaBonita(cita.fecha).toLowerCase()} a las {cita.hora} se
              eliminará y el horario quedará libre.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setVerCancelar(false)}>No, volver</Button>
            <Button textColor="#B3261E" onPress={props.alCancelar}>Sí, cancelar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colores.blanco, padding: 24, paddingTop: 50 },
  encabezado: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  titulo: { fontSize: 22, fontWeight: 'bold', color: colores.verde },
  tarjeta: { backgroundColor: colores.gris, borderRadius: 12, padding: 16, marginBottom: 20 },
  paciente: { fontSize: 18, fontWeight: 'bold' },
  telefono: { color: colores.textoGris, marginBottom: 8 },
  etiqueta: { color: colores.textoGris, fontSize: 12, marginTop: 10 },
  dato: { fontWeight: 'bold' },
  fila: { flexDirection: 'row', gap: 10 },
  mitad: { flex: 1 },
  error: { color: '#B3261E', textAlign: 'center' },
  aviso: { backgroundColor: colores.verdeClaro, color: colores.verde, borderRadius: 10, padding: 14 },
  confirmada: { alignSelf: 'flex-start', backgroundColor: colores.verdeClaro, color: colores.verde, fontSize: 12, fontWeight: 'bold', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  pendiente: { alignSelf: 'flex-start', backgroundColor: colores.amarillo, color: colores.amarilloTexto, fontSize: 12, fontWeight: 'bold', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
});
