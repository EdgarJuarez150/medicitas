// =====================================================================
// ARCHIVO: src/views/PacientesView.tsx
// CAPA: VISTA (lo que se ve)
// QUÉ HACE: lista de pacientes con buscador (solo recepción).
// USA:
//   - src/models/Paciente.ts → formatoTelefono()
//   - src/components/Encabezado.tsx → flecha de regresar y título
//   - src/theme.ts           → colores
// RECIBE DE App.tsx (props):
//   - citasVM → lista de pacientes (src/viewmodels/useCitasViewModel.ts)
//   - alRegresar      → App.tsx regresa a src/views/InicioView.tsx
//   - alAbrirPaciente → App.tsx abre src/views/FormPacienteView.tsx para editar
//   - alNuevoPaciente → App.tsx abre src/views/FormPacienteView.tsx vacío
// =====================================================================

import { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text, Button, IconButton, TextInput } from 'react-native-paper';
import { formatoTelefono } from '../models/Paciente';
import Encabezado from '../components/Encabezado';
import { colores } from '../theme';
import { CitasVM } from '../viewmodels/useCitasViewModel';

interface Props {
  citasVM: CitasVM;
  alRegresar: () => void;
  alAbrirPaciente: (id: number) => void;
  alNuevoPaciente: () => void;
}

export default function PacientesView(props: Props) {
  const pacientes = props.citasVM.pacientes; // ← vienen de la BD a través de useCitasViewModel.ts
  const [busqueda, setBusqueda] = useState('');

  // Pacientes que coinciden con la búsqueda, en orden alfabético
  const lista = pacientes
    .filter((p) => p.nombre.toLowerCase().includes(busqueda.toLowerCase()))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <Encabezado titulo="Pacientes" alRegresar={props.alRegresar} />
      <Text style={styles.subtitulo}>{pacientes.length} pacientes registrados</Text>

      <TextInput
        mode="outlined"
        placeholder="Buscar paciente por nombre..."
        value={busqueda}
        onChangeText={setBusqueda}
        left={<TextInput.Icon icon="magnify" />}
        style={styles.input}
      />

      <Button mode="contained" icon="account-plus" onPress={props.alNuevoPaciente} style={styles.boton}>
        Nuevo paciente
      </Button>

      {lista.length === 0 && <Text style={styles.vacio}>No se encontraron pacientes.</Text>}

      {/* Una tarjeta por paciente con la inicial, el nombre y el teléfono.
          Al tocarla → App.tsx (abrirPaciente) abre el formulario para editarlo */}
      {lista.map((p) => (
        <Pressable key={p.id} style={styles.tarjeta} onPress={() => props.alAbrirPaciente(p.id)}>
          <View style={styles.avatar}>
            <Text style={styles.inicial}>{p.nombre.charAt(0)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.nombre}>{p.nombre}</Text>
            <Text style={styles.telefono}>Tel. {formatoTelefono(p.telefono)}</Text>
          </View>
          <IconButton icon="chevron-right" />
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { backgroundColor: colores.blanco },
  contenedor: { padding: 24, paddingTop: 50 },
  subtitulo: { color: colores.textoGris, marginBottom: 12, marginLeft: 12 },
  input: { backgroundColor: colores.gris },
  boton: { marginVertical: 14 },
  vacio: { textAlign: 'center', color: colores.textoGris, marginTop: 20 },
  tarjeta: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colores.grisBorde, borderRadius: 10, paddingLeft: 12, marginBottom: 10, gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colores.verdeClaro, alignItems: 'center', justifyContent: 'center' },
  inicial: { color: colores.verde, fontWeight: 'bold', fontSize: 16 },
  nombre: { fontWeight: 'bold' },
  telefono: { color: colores.textoGris, fontSize: 13 },
});
