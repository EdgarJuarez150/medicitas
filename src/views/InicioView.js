import { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text, Button, IconButton, Chip, Dialog, Portal } from 'react-native-paper';
import { hoy, sumarDias, fechaBonita } from '../models/Cita';
import { colores } from '../theme';

export default function InicioView(props) {
  const { usuario, citasVM } = props;
  const esRecepcion = usuario.rol === 'recepcion';

  const [verSalir, setVerSalir] = useState(false);
  const [fecha, setFecha] = useState(hoy());
  const [filtro, setFiltro] = useState('todas');

  const citasDelDia = citasVM.citas
    .filter((c) => c.fecha === fecha)
    .sort((a, b) => a.hora.localeCompare(b.hora));

  const pendientes = citasDelDia.filter((c) => c.estado === 'pendiente').length;
  const confirmadas = citasDelDia.length - pendientes;
  const lista = filtro === 'todas' ? citasDelDia : citasDelDia.filter((c) => c.estado === filtro);

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <View style={styles.encabezado}>
        <View>
          <Text style={styles.rol}>MediCitas · {esRecepcion ? 'Recepción' : 'Doctor'}</Text>
          <Text style={styles.nombre}>{usuario.nombre}</Text>
        </View>
        <IconButton icon="logout" onPress={() => setVerSalir(true)} />
      </View>

      <Text style={styles.titulo}>{fecha === hoy() ? 'Citas de hoy' : 'Citas del día'}</Text>

      <View style={styles.selector}>
        <IconButton icon="chevron-left" onPress={() => setFecha(sumarDias(fecha, -1))} />
        <Text style={styles.fecha}>{fechaBonita(fecha)}</Text>
        <IconButton icon="chevron-right" onPress={() => setFecha(sumarDias(fecha, 1))} />
      </View>

      <View style={styles.filtros}>
        <Chip selected={filtro === 'todas'} onPress={() => setFiltro('todas')}>Todas · {citasDelDia.length}</Chip>
        <Chip selected={filtro === 'pendiente'} onPress={() => setFiltro('pendiente')}>Pendientes · {pendientes}</Chip>
        <Chip selected={filtro === 'confirmada'} onPress={() => setFiltro('confirmada')}>Confirmadas · {confirmadas}</Chip>
      </View>

      {esRecepcion ? (
        <>
          <View style={styles.botones}>
            <Button mode="contained" icon="plus" onPress={props.alNuevaCita} style={styles.mitad}>Nueva cita</Button>
            <Button mode="outlined" icon="account-group" onPress={props.alPacientes} style={styles.mitad}>Pacientes</Button>
          </View>
          <View style={styles.botones}>
            <Button mode="outlined" icon="map-marker" onPress={props.alUbicacion} style={styles.mitad}>Ubicación</Button>
            <Button mode="outlined" icon="database" onPress={props.alBaseDatos} style={styles.mitad}>Base de datos</Button>
          </View>
        </>
      ) : (
        <>
          <Text style={styles.aviso}>Modo consulta: solo puedes ver las citas.</Text>
          <Button mode="outlined" icon="map-marker" onPress={props.alUbicacion} style={styles.boton}>Ubicación de la clínica</Button>
        </>
      )}

      {lista.length === 0 && <Text style={styles.vacio}>No hay citas.</Text>}

      {lista.map((cita) => {
        const paciente = citasVM.buscarPaciente(cita.pacienteId);
        const confirmada = cita.estado === 'confirmada';
        return (
          <Pressable key={cita.id} style={styles.tarjeta} onPress={() => props.alAbrirCita(cita.id)}>
            <Text style={styles.hora}>{cita.hora}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.paciente}>{paciente ? paciente.nombre : 'Paciente eliminado'}</Text>
              <Text style={styles.motivo}>{cita.motivo}</Text>
            </View>
            <Text style={confirmada ? styles.confirmada : styles.pendiente}>
              {confirmada ? 'Confirmada' : 'Pendiente'}
            </Text>
          </Pressable>
        );
      })}

      <Portal>
        <Dialog visible={verSalir} onDismiss={() => setVerSalir(false)}>
          <Dialog.Title>¿Cerrar sesión?</Dialog.Title>
          <Dialog.Content>
            <Text>Tendrás que volver a escribir tu correo y contraseña.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setVerSalir(false)}>No, volver</Button>
            <Button onPress={props.alSalir}>Sí, salir</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const etiquetaEstado = { fontSize: 12, fontWeight: 'bold', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 };

const styles = StyleSheet.create({
  fondo: { backgroundColor: colores.blanco },
  contenedor: { padding: 24, paddingTop: 60 },
  encabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  rol: { color: colores.verde, fontWeight: 'bold' },
  nombre: { color: colores.textoGris },
  titulo: { fontSize: 26, fontWeight: 'bold', marginBottom: 12 },
  selector: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colores.gris, borderRadius: 10 },
  fecha: { fontWeight: 'bold' },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 12 },
  botones: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  mitad: { flex: 1 },
  boton: { marginBottom: 14 },
  aviso: { backgroundColor: colores.verdeClaro, color: colores.verde, borderRadius: 10, padding: 14, marginBottom: 10 },
  vacio: { textAlign: 'center', color: colores.textoGris, marginTop: 20 },
  tarjeta: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colores.grisBorde, borderRadius: 10, padding: 14, marginBottom: 10, gap: 12 },
  hora: { fontSize: 16, fontWeight: 'bold', color: colores.verde },
  paciente: { fontWeight: 'bold' },
  motivo: { color: colores.textoGris, fontSize: 13 },
  confirmada: { ...etiquetaEstado, backgroundColor: colores.verdeClaro, color: colores.verde },
  pendiente: { ...etiquetaEstado, backgroundColor: colores.amarillo, color: colores.amarilloTexto },
});
