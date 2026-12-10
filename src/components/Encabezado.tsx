import { View, StyleSheet } from 'react-native';
import { Text, IconButton } from 'react-native-paper';
import { colores } from '../theme';

interface Props {
  titulo: string;
  alRegresar: () => void;
}

export default function Encabezado({ titulo, alRegresar }: Props) {
  return (
    <View style={styles.encabezado}>
      <IconButton icon="chevron-left" onPress={alRegresar} />
      <Text style={styles.titulo}>{titulo}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  encabezado: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  titulo: { fontSize: 22, fontWeight: 'bold', color: colores.verde },
});
