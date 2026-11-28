import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NOMBRES_CATEGORIAS } from '../data/gastos';
import type { Gasto } from '../types/Gasto';

type PropsFilaGasto = {
  gasto: Gasto;
  posicion: number;
  alAlternarPago: (id: number) => void;
};

export default function FilaGasto({ gasto, posicion, alAlternarPago }: PropsFilaGasto) {
  const accionPago = gasto.pagado ? 'Marcar como pendiente' : 'Marcar como pagado';

  return (
    <View style={estilos.fila}>
      <Text style={estilos.descripcion}>{posicion}. {gasto.descripcion}</Text>
      <Text style={[estilos.categoria, estilos[gasto.categoria]]}>
        {NOMBRES_CATEGORIAS[gasto.categoria]}
      </Text>
      <Text style={estilos.monto}>L {gasto.monto.toFixed(2)}</Text>
      <Text style={estilos.estado}>{gasto.pagado ? 'Pagado' : 'Pendiente'}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={gasto.descripcion + '. ' + accionPago}
        onPress={() => alAlternarPago(gasto.id)}
        style={estilos.boton}
      >
        <Text style={estilos.textoBoton}>{accionPago}</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, gap: 6 },
  descripcion: { color: '#192B43', fontSize: 16, fontWeight: '700' },
  categoria: { fontWeight: '600' },
  comida: { color: '#9A3412' },
  transporte: { color: '#1D4F91' },
  ocio: { color: '#6B21A8' },
  estudio: { color: '#166534' },
  monto: { color: '#192B43', fontSize: 16, fontWeight: '600' },
  estado: { color: '#475569' },
  boton: {
    alignSelf: 'flex-start',
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 12,
    backgroundColor: '#E8F0FC',
    borderRadius: 8,
  },
  textoBoton: { color: '#1D4F91', fontWeight: '600' },
});
