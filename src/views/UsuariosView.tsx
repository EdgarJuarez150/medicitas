import { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text, Button, IconButton, Dialog, Portal, ActivityIndicator } from 'react-native-paper';
import { UsuariosVM } from '../viewmodels/useUsuariosViewModel';
import { CitasVM } from '../viewmodels/useCitasViewModel';
import { Usuario, nombresRol } from '../models/Usuario';
import { nombresDias, listaDias } from '../models/Doctor';
import { colores } from '../theme';

interface Props {
  usuario: Usuario;
  usuariosVM: UsuariosVM;
  citasVM: CitasVM;
  alAbrirCuenta: (id: string | null) => void;
  alCambiarContrasena: () => void;
  alSalir: () => void;
}

export default function UsuariosView(props: Props) {
  const { cuentas, cargando, error } = props.usuariosVM;
  const [verSalir, setVerSalir] = useState(false);

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      <View style={styles.fila}>
        <View style={{ flex: 1 }}>
          <Text style={styles.titulo}>Cuentas</Text>
          <Text style={styles.gris}>{props.usuario.nombre} · Administrador</Text>
        </View>
        <IconButton icon="key-variant" onPress={props.alCambiarContrasena} />
        <IconButton icon="logout" onPress={() => setVerSalir(true)} />
      </View>

      <Button mode="contained" icon="account-plus" onPress={() => props.alAbrirCuenta(null)} style={{ marginVertical: 14 }}>
        Nueva cuenta
      </Button>

      {cargando && <ActivityIndicator style={{ marginVertical: 10 }} />}
      {error !== '' && <Text style={styles.error}>{error}</Text>}
      {!cargando && cuentas.length === 0 && (
        <Text style={styles.gris}>Todavía no hay cuentas. Crea la de recepción y la de cada doctor.</Text>
      )}

      {cuentas.map((c) => {
        const doctor = props.citasVM.doctores.find((d) => d.perfil_id === c.id);
        return (
          <Pressable key={c.id} style={[styles.tarjeta, !c.activo && { opacity: 0.55 }]} onPress={() => props.alAbrirCuenta(c.id)}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: 'bold' }}>{c.nombre}</Text>
              <Text style={styles.gris}>@{c.usuario} · {nombresRol[c.rol]}</Text>
              {doctor && (
                <Text style={styles.gris}>
                  {doctor.especialidad} · {listaDias(doctor.dias).map((n) => nombresDias[n]).join(' ')} · {doctor.hora_inicio}–{doctor.hora_fin}
                </Text>
              )}
              <View style={[styles.fila, { gap: 8, marginTop: 4 }]}>
                <Text style={c.activo ? styles.verde : styles.rojo}>{c.activo ? '● Activa' : '● Desactivada'}</Text>
                {c.debe_cambiar && <Text style={styles.amarillo}>Contraseña genérica</Text>}
              </View>
            </View>
            <IconButton icon="chevron-right" />
          </Pressable>
        );
      })}

      <Portal>
        <Dialog visible={verSalir} onDismiss={() => setVerSalir(false)}>
          <Dialog.Title>¿Cerrar sesión?</Dialog.Title>
          <Dialog.Actions>
            <Button onPress={() => setVerSalir(false)}>No</Button>
            <Button onPress={props.alSalir}>Sí, salir</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { backgroundColor: colores.blanco },
  contenedor: { padding: 24, paddingTop: 50 },
  fila: { flexDirection: 'row', alignItems: 'center' },
  titulo: { fontSize: 26, fontWeight: 'bold', color: colores.verde },
  tarjeta: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colores.grisBorde, borderRadius: 10, paddingLeft: 14, paddingVertical: 10, marginBottom: 10 },
  gris: { color: colores.textoGris, fontSize: 13 },
  verde: { color: colores.verde, fontSize: 12 },
  rojo: { color: colores.rojo, fontSize: 12 },
  amarillo: { color: colores.amarilloTexto, fontSize: 12 },
  error: { color: colores.rojo },
});
