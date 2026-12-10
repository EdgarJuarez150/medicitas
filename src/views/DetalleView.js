import { View, StyleSheet } from 'react-native';
import { Text, Button, IconButton } from 'react-native-paper';
import { fechaBonita } from '../models/Cita';
import { colores } from '../theme';

// VISTA: detalle de una cita
// Confirmar y cancelar la cita se hacen en el Sprint 3
export default function DetalleView(props) {
  const cita = props.citasVM.buscarCita(props.citaId);
  const paciente = props.citasVM.buscarPaciente(cita.pacienteId);
  const esRecepcion = props.usuario.rol === 'recepcion';

  return (
    <View style={styles.contenedor}>
      <View style={styles.encabezado}>
        <IconButton icon="chevron-left" onPress={props.alRegresar} />
        <Text style={styles.titulo}>Detalle de cita</Text>
      </View>

      <View style={styles.tarjeta}>
        <Text style={styles.paciente}>{paciente.nombre}</Text>
        <Text style={styles.telefono}>Tel. {paciente.telefono}</Text>
        <Text style={cita.estado === 'confirmada' ? styles.confirmada : styles.pendiente}>
          {cita.estado === 'confirmada' ? 'Confirmada' : 'Pendiente'}
        </Text>

        <Text style={styles.etiqueta}>Fecha</Text>
        <Text style={styles.dato}>{fechaBonita(cita.fecha)}</Text>
        <Text style={styles.etiqueta}>Hora</Text>
        <Text style={styles.dato}>{cita.hora}</Text>
        <Text style={styles.etiqueta}>Motivo</Text>
        <Text style={styles.dato}>{cita.motivo}</Text>
      </View>

      {esRecepcion ? (
        <Button mode="contained" icon="pencil" onPress={props.alEditar}>
          Editar cita
        </Button>
      ) : (
        <Text style={styles.aviso}>Modo consulta: no puedes modificar esta cita.</Text>
      )}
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
  aviso: { backgroundColor: colores.verdeClaro, color: colores.verde, borderRadius: 10, padding: 14 },
  confirmada: { alignSelf: 'flex-start', backgroundColor: colores.verdeClaro, color: colores.verde, fontSize: 12, fontWeight: 'bold', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  pendiente: { alignSelf: 'flex-start', backgroundColor: colores.amarillo, color: colores.amarilloTexto, fontSize: 12, fontWeight: 'bold', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
});
