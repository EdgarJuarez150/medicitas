import { registerRootComponent } from 'expo';
import { createElement } from 'react';
import { ScrollView, Text } from 'react-native';

let App;
try {
  App = require('./App').default;
} catch (e) {
  const detalle = String((e && e.stack) || e);
  App = () =>
    createElement(ScrollView, { contentContainerStyle: { padding: 24, paddingTop: 60 } },
      createElement(Text, { style: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 } }, 'MediCitas no pudo iniciar'),
      createElement(Text, { selectable: true, style: { fontSize: 12 } }, detalle));
}

registerRootComponent(App);
