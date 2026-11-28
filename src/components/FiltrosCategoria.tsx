import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NOMBRES_CATEGORIAS } from '../data/gastos';
import type { FiltroCategoria } from '../types/Gasto';

const OPCIONES_FILTRO: FiltroCategoria[] = ['todas', 'comida', 'transporte', 'ocio', 'estudio'];

type PropsFiltrosCategoria = {
  filtroActivo: FiltroCategoria;
  alSeleccionar: (filtro: FiltroCategoria) => void;
};

export default function FiltrosCategoria({ filtroActivo, alSeleccionar }: PropsFiltrosCategoria) {
  return (
    <View style={estilos.filtros}>
      {OPCIONES_FILTRO.map((opcion) => {
        const seleccionado = opcion === filtroActivo;
        return (
          <Pressable
            key={opcion}
            accessibilityRole="button"
            accessibilityState={{ selected: seleccionado }}
            onPress={() => alSeleccionar(opcion)}
            style={[estilos.boton, seleccionado && estilos.botonActivo]}
          >
            <Text style={[estilos.texto, seleccionado && estilos.textoActivo]}>
              {opcion === 'todas' ? 'Todas' : NOMBRES_CATEGORIAS[opcion]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  boton: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
  },
  botonActivo: { backgroundColor: '#1D4F91' },
  texto: { color: '#334155', fontWeight: '600' },
  textoActivo: { color: '#FFFFFF' },
});
