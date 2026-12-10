// =====================================================================
// ARCHIVO: src/views/InicioView.js
// CAPA: VISTA (lo que se ve)
// QUÉ HACE: pantalla principal: resumen del día, cambio de fecha, filtros,
//           citas del día y botones para ir a las demás pantallas.
// USA:
//   - src/viewmodels/useInicioViewModel.js → fecha, filtro, lista y resumen del día
//   - src/components/EtiquetaEstado.js    → etiqueta de color del estado
//   - src/models/Cita.js → fechaBonita()
//   - src/theme.js       → colores
// RECIBE DE App.js (props):
//   - usuario → quién entró (viene de la tabla usuarios a través del login)
//   - citasVM → citas y pacientes (src/viewmodels/useCitasViewModel.js)
//   - alSalir, alAbrirCita, alNuevaCita, alPacientes, alUbicacion
//     → funciones de App.js que cambian de pantalla
// =====================================================================

import { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text, Button, IconButton, Chip, Dialog, Portal } from 'react-native-paper';
import useInicioViewModel from '../viewmodels/useInicioViewModel';
import EtiquetaEstado from '../components/EtiquetaEstado';
import { fechaBonita } from '../models/Cita';
import { colores } from '../theme';

// Filtros que se muestran como chips: [valor, texto]
const filtros = [
  ['todas', 'Todas'], ['pendiente', 'Pendientes'], ['confirmada', 'Confirmadas'],
  ['atendida', 'Atendidas'], ['no_asistio', 'No asistió'],
];

export default function InicioView(props) {
  const { usuario, citasVM } = props;
  const esRecepcion = usuario.rol === 'recepcion'; // decide qué botones se ven
  const vm = useInicioViewModel(citasVM);          // → lógica de la pantalla
  const [verSalir, setVerSalir] = useState(false); // diálogo "¿Cerrar sesión?"

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      {/* Encabezado con el rol, el nombre y el botón de cerrar sesión */}
      <View style={styles.encabezado}>
        <View>
          <Text style={styles.rol}>MediCitas · {esRecepcion ? 'Recepción' : 'Doctor'}</Text>
          <Text style={styles.nombre}>{usuario.nombre}</Text>
        </View>
        <IconButton icon="logout" onPress={() => setVerSalir(true)} />
      </View>

      <Text style={styles.titulo}>{vm.esHoy ? 'Citas de hoy' : 'Citas del día'}</Text>

      {/* Selector de fecha: las flechas restan o suman un día */}
      <View style={styles.selector}>
        <IconButton icon="chevron-left" onPress={vm.anterior} />
        <Text style={styles.fecha}>{fechaBonita(vm.fecha)}</Text>
        <IconButton icon="chevron-right" onPress={vm.siguiente} />
      </View>

      {/* RESUMEN DEL DÍA: 4 cuadros con los números que calcula useInicioViewModel.js */}
      <View style={styles.resumen}>
        {[
          ['Citas', vm.resumen.total],
          ['Atendidas', vm.resumen.atendidas],
          ['Faltaron', vm.resumen.faltaron],
          ['Asistencia', vm.resumen.asistencia],
        ].map(([texto, valor]) => (
          <View key={texto} style={styles.cuadro}>
            <Text style={styles.valor}>{valor}</Text>
            <Text style={styles.texto}>{texto}</Text>
          </View>
        ))}
      </View>

      {/* Filtros con el número de citas de cada tipo */}
      <View style={styles.filtros}>
        {filtros.map(([valor, texto]) => (
          <Chip key={valor} selected={vm.filtro === valor} onPress={() => vm.setFiltro(valor)}>
            {texto} · {valor === 'todas' ? vm.resumen.total : vm.contar(valor)}
          </Chip>
        ))}
      </View>

      {/* Botones: recepción ve todos; el doctor solo ve el aviso y la ubicación.
          Cada botón llama a una función de App.js que cambia de pantalla. */}
      {esRecepcion ? (
        <>
          <View style={styles.botones}>
            <Button mode="contained" icon="plus" onPress={props.alNuevaCita} style={styles.mitad}>Nueva cita</Button>
            <Button mode="outlined" icon="account-group" onPress={props.alPacientes} style={styles.mitad}>Pacientes</Button>
          </View>
          <Button mode="outlined" icon="map-marker" onPress={props.alUbicacion} style={styles.boton}>Ubicación de la clínica</Button>
        </>
      ) : (
        <>
          <Text style={styles.aviso}>Modo consulta: solo puedes ver las citas.</Text>
          <Button mode="outlined" icon="map-marker" onPress={props.alUbicacion} style={styles.boton}>Ubicación de la clínica</Button>
        </>
      )}

      {vm.lista.length === 0 && <Text style={styles.vacio}>No hay citas.</Text>}

      {/* Tarjetas de las citas. Al tocar una → App.js (abrirCita) abre src/views/DetalleView.js */}
      {vm.lista.map((cita) => {
        const paciente = citasVM.buscarPaciente(cita.pacienteId); // → useCitasViewModel.js
        return (
          <Pressable key={cita.id} style={styles.tarjeta} onPress={() => props.alAbrirCita(cita.id)}>
            <Text style={styles.hora}>{cita.hora}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.paciente}>{paciente ? paciente.nombre : 'Paciente eliminado'}</Text>
              <Text style={styles.motivo}>{cita.motivo}</Text>
            </View>
            <EtiquetaEstado estado={cita.estado} />
          </Pressable>
        );
      })}

      {/* Diálogo para confirmar si quiere salir. "Sí, salir" → App.js (salir) regresa al login */}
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

const styles = StyleSheet.create({
  fondo: { backgroundColor: colores.blanco },
  contenedor: { padding: 24, paddingTop: 60 },
  encabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  rol: { color: colores.verde, fontWeight: 'bold' },
  nombre: { color: colores.textoGris },
  titulo: { fontSize: 26, fontWeight: 'bold', marginBottom: 12 },
  selector: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colores.gris, borderRadius: 10 },
  fecha: { fontWeight: 'bold' },
  resumen: { flexDirection: 'row', gap: 8, marginTop: 12 },
  cuadro: { flex: 1, backgroundColor: colores.verdeClaro, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  valor: { fontSize: 18, fontWeight: 'bold', color: colores.verde },
  texto: { fontSize: 11, color: colores.textoGris },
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
});
