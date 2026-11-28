import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import FilaGasto from './src/components/FilaGasto';
import FiltrosCategoria from './src/components/FiltrosCategoria';
import { GASTOS_INICIALES } from './src/data/gastos';
import type { FiltroCategoria, Gasto } from './src/types/Gasto';

const PRESUPUESTO_MINIMO = 500;
const PRESUPUESTO_MAXIMO = 5000;
const AJUSTE_PRESUPUESTO = 100;

export default function App() {
  const [gastos, establecerGastos] = useState<Gasto[]>(GASTOS_INICIALES);
  const [presupuesto, establecerPresupuesto] = useState<number>(1500);
  const [filtroCategoria, establecerFiltroCategoria] = useState<FiltroCategoria>('todas');
  const [soloPendientes, establecerSoloPendientes] = useState<boolean>(false);

  const enMinimo = presupuesto <= PRESUPUESTO_MINIMO;
  const enMaximo = presupuesto >= PRESUPUESTO_MAXIMO;
  const gastosVisibles = gastos.filter((gasto) =>
    (filtroCategoria === 'todas' || gasto.categoria === filtroCategoria) &&
    (!soloPendientes || !gasto.pagado),
  );
  const detalleCategoria = filtroCategoria === 'todas' ? '' : ` de ${filtroCategoria}`;
  const detallePendientes = soloPendientes ? ' pendientes' : '';
  const mensajeVacio = `No hay gastos${detalleCategoria}${detallePendientes}`;

  function ajustarPresupuesto(ajuste: number) {
    establecerPresupuesto((anterior) =>
      Math.min(PRESUPUESTO_MAXIMO, Math.max(PRESUPUESTO_MINIMO, anterior + ajuste)),
    );
  }

  function alternarPago(id: number) {
    establecerGastos((anteriores) =>
      anteriores.map((gasto) => gasto.id === id ? { ...gasto, pagado: !gasto.pagado } : gasto),
    );
  }

  function eliminarGasto(id: number) {
    establecerGastos((anteriores) => anteriores.filter((gasto) => gasto.id !== id));
  }

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido}>
      <Text accessibilityRole="header" style={estilos.titulo}>Mis gastos de la semana</Text>
      <View style={estilos.tarjeta}>
        <Text style={estilos.etiqueta}>Presupuesto semanal</Text>
        <Text style={estilos.monto}>L {presupuesto.toFixed(2)}</Text>
        <View style={estilos.acciones}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reducir presupuesto en 100 lempiras"
            accessibilityState={{ disabled: enMinimo }}
            disabled={enMinimo}
            onPress={() => ajustarPresupuesto(-AJUSTE_PRESUPUESTO)}
            style={[estilos.boton, enMinimo && estilos.botonDeshabilitado]}
          >
            <Text style={estilos.textoBoton}>−100</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Aumentar presupuesto en 100 lempiras"
            accessibilityState={{ disabled: enMaximo }}
            disabled={enMaximo}
            onPress={() => ajustarPresupuesto(AJUSTE_PRESUPUESTO)}
            style={[estilos.boton, enMaximo && estilos.botonDeshabilitado]}
          >
            <Text style={estilos.textoBoton}>+100</Text>
          </Pressable>
        </View>
      </View>
      <View style={estilos.lista}>
        <Text accessibilityRole="header" style={estilos.subtitulo}>Gastos registrados</Text>
        <FiltrosCategoria filtroActivo={filtroCategoria} alSeleccionar={establecerFiltroCategoria} />
        <View style={estilos.filtroPendientes}>
          <Text style={estilos.etiqueta}>Solo pendientes</Text>
          <Switch
            accessibilityLabel="Solo pendientes"
            value={soloPendientes}
            onValueChange={establecerSoloPendientes}
          />
        </View>
        {gastosVisibles.length === 0 && <Text style={estilos.etiqueta}>{mensajeVacio}</Text>}
        {gastosVisibles.map((gasto, indice) => (
          <FilaGasto
            key={gasto.id}
            gasto={gasto}
            posicion={indice + 1}
            alAlternarPago={alternarPago}
            alEliminar={eliminarGasto}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#F2F5F9' },
  contenido: { width: '100%', maxWidth: 560, alignSelf: 'center', padding: 24, paddingTop: 64, gap: 20 },
  titulo: { color: '#192B43', fontSize: 28, fontWeight: '700' },
  subtitulo: { color: '#192B43', fontSize: 20, fontWeight: '700' },
  lista: { gap: 12 },
  filtroPendientes: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  tarjeta: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, gap: 8 },
  etiqueta: { color: '#475569', fontSize: 16 },
  monto: { color: '#192B43', fontSize: 32, fontWeight: '700' },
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
