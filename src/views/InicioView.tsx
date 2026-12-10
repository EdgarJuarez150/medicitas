import { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text, Button, IconButton, Dialog, Portal, ActivityIndicator } from 'react-native-paper';
import useInicioViewModel, { Filtro } from '../viewmodels/useInicioViewModel';
import { CitasVM } from '../viewmodels/useCitasViewModel';
import EtiquetaEstado from '../components/EtiquetaEstado';
import { fechaBonita } from '../models/Cita';
import { Usuario, nombresRol } from '../models/Usuario';
import { colores } from '../theme';
import Opcion from '../components/Opcion';

const filtros: [Filtro, string][] = [
  ['todas', 'Todas'], ['pendiente', 'Pendientes'],
  ['confirmada', 'Confirmadas'], ['atendida', 'Atendidas'], ['no_asistio', 'No asistió'],
];

interface Props {
  usuario: Usuario;
  citasVM: CitasVM;
  alSalir: () => void;
  alAbrirCita: (id: number) => void;
  alNuevaCita: () => void;
  alPacientes: () => void;
  alUbicacion: () => void;
  alCambiarContrasena: () => void;
}

export default function InicioView(props: Props) {
  const { usuario, citasVM } = props;
  const esRecepcion = usuario.rol === 'recepcion';
  const vm = useInicioViewModel(citasVM);
  const [verSalir, setVerSalir] = useState(false);

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <View style={styles.encabezado}>
        <View>
          <Text style={styles.rol}>MediCitas · {nombresRol[usuario.rol]}</Text>
          <Text style={styles.nombre}>{usuario.nombre}</Text>
        </View>
        <View style={{ flexDirection: 'row' }}>
          <IconButton icon="key-variant" onPress={props.alCambiarContrasena} />
          <IconButton icon="logout" onPress={() => setVerSalir(true)} />
        </View>
      </View>

      {citasVM.cargando && <ActivityIndicator style={{ marginVertical: 8 }} />}
      {citasVM.error !== '' && (
        <Text style={styles.errorCaja} onPress={citasVM.recargar}>{citasVM.error} Toca para reintentar.</Text>
      )}

      <Text style={styles.titulo}>{vm.esHoy ? 'Citas de hoy' : 'Citas del día'}</Text>
      <View style={styles.selector}>
        <IconButton icon="chevron-left" onPress={vm.anterior} />
        <Text style={{ fontWeight: 'bold' }}>{fechaBonita(vm.fecha)}</Text>
        <IconButton icon="chevron-right" onPress={vm.siguiente} />
      </View>

      {esRecepcion && (
        <View style={styles.filtros}>
          <Opcion seleccionada={vm.doctorId === null} onPress={() => vm.setDoctorId(null)}>Todos</Opcion>
          {citasVM.doctores.filter((d) => d.activo).map((d) => (
            <Opcion key={d.id} seleccionada={vm.doctorId === d.id} onPress={() => vm.setDoctorId(d.id)}>{d.nombre}</Opcion>
          ))}
        </View>
      )}

      <View style={styles.resumen}>
        {([['Citas', vm.resumen.total], ['Atendidas', vm.resumen.atendidas], ['Faltaron', vm.resumen.faltaron], ['Asistencia', vm.resumen.asistencia]] as [string, number | string][]).map(([texto, valor]) => (
          <View key={texto} style={styles.cuadro}>
            <Text style={styles.valor}>{valor}</Text>
            <Text style={styles.texto}>{texto}</Text>
          </View>
        ))}
      </View>

      <View style={styles.filtros}>
        {filtros.map(([valor, texto]) => (
          <Opcion key={valor} seleccionada={vm.filtro === valor} onPress={() => vm.setFiltro(valor)}>
            {texto} · {valor === 'todas' ? vm.resumen.total : vm.contar(valor)}
          </Opcion>
        ))}
      </View>

      {esRecepcion ? (
        <>
          <View style={styles.botones}>
            <Button mode="contained" icon="plus" onPress={props.alNuevaCita} style={styles.mitad}>Nueva cita</Button>
            <Button mode="outlined" icon="account-group" onPress={props.alPacientes} style={styles.mitad}>Pacientes</Button>
          </View>
          <Button mode="outlined" icon="map-marker" onPress={props.alUbicacion} style={{ marginBottom: 14 }}>Ubicación de la clínica</Button>
        </>
      ) : (
        <>
          <Text style={styles.aviso}>Ves solo tus citas. Puedes marcar Atendida o No asistió desde el detalle.</Text>
          <Button mode="outlined" icon="map-marker" onPress={props.alUbicacion} style={{ marginBottom: 14 }}>Ubicación de la clínica</Button>
        </>
      )}

      {vm.lista.length === 0 && !citasVM.cargando && <Text style={styles.vacio}>No hay citas.</Text>}

      {vm.lista.map((cita) => (
        <Pressable key={cita.id} style={styles.tarjeta} onPress={() => props.alAbrirCita(cita.id)}>
          <Text style={styles.hora}>{cita.hora}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: 'bold' }}>{citasVM.buscarPaciente(cita.paciente_id)?.nombre ?? 'Paciente'}</Text>
            <Text style={styles.motivo}>
              {cita.motivo}{esRecepcion ? ' · ' + (citasVM.buscarDoctor(cita.doctor_id)?.nombre ?? '') : ''}
            </Text>
          </View>
          <EtiquetaEstado estado={cita.estado} />
        </Pressable>
      ))}

      <Portal>
        <Dialog visible={verSalir} onDismiss={() => setVerSalir(false)}>
          <Dialog.Title>¿Cerrar sesión?</Dialog.Title>
          <Dialog.Content><Text>Tendrás que volver a escribir tu correo y contraseña.</Text></Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setVerSalir(false)}>No, volver</Button>
            <Button onPress={props.alSalir}>Sí, salir</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { backgroundColor: colores.blanco },
  contenedor: { padding: 24, paddingTop: 60 },
  encabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  rol: { color: colores.verde, fontWeight: 'bold' },
  nombre: { color: colores.textoGris },
  errorCaja: { backgroundColor: colores.rojoClaro, color: colores.rojo, borderRadius: 10, padding: 12, marginBottom: 10 },
  titulo: { fontSize: 26, fontWeight: 'bold', marginBottom: 12 },
  selector: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colores.gris, borderRadius: 10 },
  resumen: { flexDirection: 'row', gap: 8, marginTop: 12 },
  cuadro: { flex: 1, backgroundColor: colores.verdeClaro, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  valor: { fontSize: 18, fontWeight: 'bold', color: colores.verde },
  texto: { fontSize: 11, color: colores.textoGris },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 10 },
  botones: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  mitad: { flex: 1 },
  aviso: { backgroundColor: colores.verdeClaro, color: colores.verde, borderRadius: 10, padding: 14, marginBottom: 10 },
  vacio: { textAlign: 'center', color: colores.textoGris, marginTop: 20 },
  tarjeta: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colores.grisBorde, borderRadius: 10, padding: 14, marginBottom: 10, gap: 12 },
  hora: { fontSize: 16, fontWeight: 'bold', color: colores.verde },
  motivo: { color: colores.textoGris, fontSize: 13 },
});
