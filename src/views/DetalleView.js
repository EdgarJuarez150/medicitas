// =====================================================================
// ARCHIVO: src/views/DetalleView.js
// CAPA: VISTA (lo que se ve)
// QUÉ HACE: muestra el detalle de una cita y, para recepción, los botones
//           Llamar, WhatsApp, Confirmar, Editar y Cancelar.
// USA:
//   - src/viewmodels/useContactoViewModel.js → lógica de Llamar y WhatsApp
//   - src/models/Cita.js     → fechaBonita()
//   - src/models/Paciente.js → formatoTelefono()
//   - src/theme.js           → colores
// RECIBE DE App.js (props):
//   - citaId  → id de la cita que se tocó en src/views/InicioView.js
//   - citasVM → citas y pacientes (src/viewmodels/useCitasViewModel.js)
//   - usuario → para saber si es recepción o doctor
//   - alRegresar, alEditar, alCancelar → funciones de App.js
// =====================================================================

import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, IconButton, Dialog, Portal } from 'react-native-paper';
import useContactoViewModel from '../viewmodels/useContactoViewModel';
import { fechaBonita } from '../models/Cita';
import { formatoTelefono } from '../models/Paciente';
import { colores } from '../theme';

export default function DetalleView(props) {
  // → Busca la cita y su paciente en useCitasViewModel.js
  const cita = props.citasVM.buscarCita(props.citaId);
  const paciente = cita ? props.citasVM.buscarPaciente(cita.pacienteId) : null;

  const [verCancelar, setVerCancelar] = useState(false); // diálogo "¿Cancelar esta cita?"
  const contacto = useContactoViewModel(paciente, cita);  // → botones Llamar y WhatsApp

  // Si la cita o el paciente ya se borraron no se dibuja nada.
  // (Va después de los useState porque React pide llamarlos siempre en el mismo orden.)
  if (!cita || !paciente) return null;

  const esRecepcion = props.usuario.rol === 'recepcion';
  const confirmada = cita.estado === 'confirmada';

  return (
    <View style={styles.contenedor}>
      <View style={styles.encabezado}>
        <IconButton icon="chevron-left" onPress={props.alRegresar} />
        <Text style={styles.titulo}>Detalle de cita</Text>
      </View>

      {/* Tarjeta con los datos de la cita y del paciente */}
      <View style={styles.tarjeta}>
        <Text style={styles.paciente}>{paciente.nombre}</Text>
        <Text style={styles.telefono}>Tel. {formatoTelefono(paciente.telefono)}</Text>
        <Text style={[styles.estado, confirmada ? styles.confirmada : styles.pendiente]}>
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
          {/* Contactar al paciente → src/viewmodels/useContactoViewModel.js */}
          <View style={styles.fila}>
            <Button mode="contained-tonal" icon="phone" style={styles.mitad} onPress={contacto.llamar}>Llamar</Button>
            <Button mode="contained-tonal" icon="whatsapp" style={styles.mitad} onPress={contacto.enviarWhatsApp}>WhatsApp</Button>
          </View>
          {contacto.aviso !== '' && (
            <Text style={styles.error} onPress={contacto.cerrarAviso}>{contacto.aviso}</Text>
          )}

          {/* → useCitasViewModel.js cambia el estado y lo guarda en la BD */}
          <Button mode="contained" icon={confirmada ? 'undo' : 'check'} onPress={() => props.citasVM.cambiarEstado(cita.id)}>
            {confirmada ? 'Marcar como pendiente' : 'Confirmar cita'}
          </Button>

          {/* → App.js abre src/views/FormCitaView.js con esta cita para editarla */}
          <Button mode="outlined" icon="pencil" onPress={props.alEditar}>Editar cita</Button>

          <Button mode="outlined" icon="close" textColor={colores.rojo} onPress={() => setVerCancelar(true)}>
            Cancelar cita
          </Button>
        </View>
      ) : (
        <Text style={styles.aviso}>Modo consulta: no puedes modificar esta cita.</Text>
      )}

      {/* Diálogo de cancelar. "Sí, cancelar" → App.js (cancelarCita) → useCitasViewModel.js borra la cita */}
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
            <Button textColor={colores.rojo} onPress={props.alCancelar}>Sí, cancelar</Button>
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
  error: { color: colores.rojo, textAlign: 'center' },
  aviso: { backgroundColor: colores.verdeClaro, color: colores.verde, borderRadius: 10, padding: 14 },
  estado: { alignSelf: 'flex-start', fontSize: 12, fontWeight: 'bold', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  confirmada: { backgroundColor: colores.verdeClaro, color: colores.verde },
  pendiente: { backgroundColor: colores.amarillo, color: colores.amarilloTexto },
});
