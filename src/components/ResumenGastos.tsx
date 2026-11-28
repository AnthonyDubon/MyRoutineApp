import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NOMBRES_CATEGORIAS } from '../data/gastos';
import type { MayorGasto, ProgresoPresupuesto } from '../types/Gasto';

type PropsResumenGastos = {
  presupuesto: number;
  totalSemanal: number;
  totalPendiente: number;
  totalVisible: number;
  mayorGasto: MayorGasto | null;
  progreso: ProgresoPresupuesto;
  enMinimo: boolean;
  enMaximo: boolean;
  alReducir: () => void;
  alAumentar: () => void;
};

export default function ResumenGastos({
  presupuesto,
  totalSemanal,
  totalPendiente,
  totalVisible,
  mayorGasto,
  progreso,
  enMinimo,
  enMaximo,
  alReducir,
  alAumentar,
}: PropsResumenGastos) {
  return (
    <View style={estilos.tarjeta}>
      <Text accessibilityRole="header" style={estilos.titulo}>Resumen semanal</Text>
      <Text style={estilos.etiqueta}>Presupuesto semanal</Text>
      <Text style={estilos.monto}>L {presupuesto.toFixed(2)}</Text>
      <Text style={estilos.etiqueta}>Total semanal · L {totalSemanal.toFixed(2)}</Text>
      <Text style={estilos.etiqueta}>Total pendiente · L {totalPendiente.toFixed(2)}</Text>
      <Text style={estilos.etiqueta}>Total visible · L {totalVisible.toFixed(2)}</Text>
      <Text style={estilos.etiqueta}>Presupuesto utilizado · {progreso.porcentaje.toFixed(1)} %</Text>
      <View style={estilos.barra}>
        <View style={[estilos.relleno, estilos[progreso.color], { width: `${progreso.ancho}%` }]} />
      </View>
      {progreso.excedente > 0 && (
        <Text style={estilos.excedente}>Excedió el presupuesto por L {progreso.excedente.toFixed(2)}</Text>
      )}
      <Text style={estilos.etiqueta}>
        {mayorGasto
          ? `Mayor gasto · ${NOMBRES_CATEGORIAS[mayorGasto.categoria]} · L ${mayorGasto.monto.toFixed(2)}`
          : 'Mayor gasto · Sin gastos registrados'}
      </Text>
      <View style={estilos.acciones}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Reducir presupuesto en 100 lempiras"
          accessibilityState={{ disabled: enMinimo }}
          disabled={enMinimo}
          onPress={alReducir}
          style={[estilos.boton, enMinimo && estilos.botonDeshabilitado]}
        >
          <Text style={estilos.textoBoton}>−100</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Aumentar presupuesto en 100 lempiras"
          accessibilityState={{ disabled: enMaximo }}
          disabled={enMaximo}
          onPress={alAumentar}
          style={[estilos.boton, enMaximo && estilos.botonDeshabilitado]}
        >
          <Text style={estilos.textoBoton}>+100</Text>
        </Pressable>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, gap: 8 },
  titulo: { color: '#192B43', fontSize: 20, fontWeight: '700' },
  etiqueta: { color: '#475569', fontSize: 16 },
  monto: { color: '#192B43', fontSize: 32, fontWeight: '700' },
  barra: { height: 10, borderRadius: 5, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  relleno: { height: '100%' },
  verde: { backgroundColor: '#15803D' },
  amarillo: { backgroundColor: '#CA8A04' },
  rojo: { backgroundColor: '#B91C1C' },
  excedente: { color: '#991B1B', fontSize: 16, fontWeight: '600' },
  acciones: { flexDirection: 'row', gap: 12, marginTop: 8 },
  boton: {
    flex: 1,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
    borderRadius: 10,
    backgroundColor: '#1D4F91',
  },
  botonDeshabilitado: { backgroundColor: '#69788D' },
  textoBoton: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
