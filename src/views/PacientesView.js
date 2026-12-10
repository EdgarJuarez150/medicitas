import { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text, Button, IconButton, TextInput } from 'react-native-paper';
import { formatoTelefono } from '../models/Paciente';
import { colores } from '../theme';

// VISTA: lista de pacientes (solo recepcion)
export default function PacientesView(props) {
  const citasVM = props.citasVM;
  const [busqueda, setBusqueda] = useState('');

  // Pacientes que coinciden con la busqueda, en orden alfabetico
  const lista = citasVM.pacientes
    .filter((p) => p.nombre.toLowerCase().includes(busqueda.toLowerCase()))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <View style={styles.encabezado}>
        <IconButton icon="chevron-left" onPress={props.alRegresar} />
        <Text style={styles.titulo}>Pacientes</Text>
      </View>
      <Text style={styles.subtitulo}>{citasVM.pacientes.length} pacientes registrados</Text>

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

      {lista.map((p) => (
        <Pressable key={p.id} style={styles.tarjeta} onPress={() => props.alAbrirPaciente(p.id)}>
          <View style={styles.avatar}>
            <Text style={styles.iniciales}>{p.nombre.charAt(0)}</Text>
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
  encabezado: { flexDirection: 'row', alignItems: 'center' },
  titulo: { fontSize: 22, fontWeight: 'bold', color: colores.verde },
  subtitulo: { color: colores.textoGris, marginBottom: 12, marginLeft: 12 },
  input: { backgroundColor: colores.gris },
  boton: { marginVertical: 14 },
  vacio: { textAlign: 'center', color: colores.textoGris, marginTop: 20 },
  tarjeta: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colores.grisBorde, borderRadius: 10, paddingLeft: 12, marginBottom: 10, gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colores.verdeClaro, alignItems: 'center', justifyContent: 'center' },
  iniciales: { color: colores.verde, fontWeight: 'bold', fontSize: 16 },
  nombre: { fontWeight: 'bold' },
  telefono: { color: colores.textoGris, fontSize: 13 },
});
