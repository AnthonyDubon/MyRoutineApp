import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import FilaGasto from './src/components/FilaGasto';
import FiltrosCategoria from './src/components/FiltrosCategoria';
import ResumenGastos from './src/components/ResumenGastos';
import { CATEGORIAS, GASTOS_INICIALES } from './src/data/gastos';
import type { Categoria, FiltroCategoria, Gasto, MayorGasto, ProgresoPresupuesto } from './src/types/Gasto';

const PRESUPUESTO_MINIMO = 500;
const PRESUPUESTO_MAXIMO = 5000;
const AJUSTE_PRESUPUESTO = 100;

function sumarMontos(gastos: Gasto[]) {
  return gastos.reduce((centavos, gasto) => centavos + Math.round(gasto.monto * 100), 0) / 100;
}

export default function App() {
  const [gastos, establecerGastos] = useState<Gasto[]>(GASTOS_INICIALES);
  const [presupuesto, establecerPresupuesto] = useState<number>(1500);
  const [filtroCategoria, establecerFiltroCategoria] = useState<FiltroCategoria>('todas');
  const [soloPendientes, establecerSoloPendientes] = useState<boolean>(false);

  const enMinimo = presupuesto <= PRESUPUESTO_MINIMO;
  const enMaximo = presupuesto >= PRESUPUESTO_MAXIMO;
  const gastosVisibles = useMemo(() => gastos.filter((gasto) =>
    (filtroCategoria === 'todas' || gasto.categoria === filtroCategoria) &&
    (!soloPendientes || !gasto.pagado),
  ), [gastos, filtroCategoria, soloPendientes]);

  const totalSemanal = useMemo(() => sumarMontos(gastos), [gastos]);
  const totalPendiente = useMemo(() => sumarMontos(gastos.filter((gasto) => !gasto.pagado)), [gastos]);
  const totalVisible = useMemo(() => sumarMontos(gastosVisibles), [gastosVisibles]);

  const mayorGasto = useMemo<MayorGasto | null>(() => {
    const totales = gastos.reduce<Partial<Record<Categoria, number>>>((montos, gasto) => ({
      ...montos,
      [gasto.categoria]: (montos[gasto.categoria] ?? 0) + Math.round(gasto.monto * 100),
    }), {});

    return CATEGORIAS.reduce<MayorGasto | null>((mayor, categoria) => {
      const monto = (totales[categoria] ?? 0) / 100;
      // Al comparar con >, un empate conserva la primera categoría del filtro.
      return monto > (mayor?.monto ?? 0) ? { categoria, monto } : mayor;
    }, null);
  }, [gastos]);

  const progreso = useMemo<ProgresoPresupuesto>(() => {
    const porcentaje = (totalSemanal / presupuesto) * 100;
    return {
      porcentaje,
      ancho: Math.min(porcentaje, 100),
      color: totalSemanal > presupuesto ? 'rojo' : totalSemanal < presupuesto * 0.7 ? 'verde' : 'amarillo',
      excedente: Math.max(0, totalSemanal - presupuesto),
    };
  }, [totalSemanal, presupuesto]);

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
      <ResumenGastos
        presupuesto={presupuesto}
        totalSemanal={totalSemanal}
        totalPendiente={totalPendiente}
        totalVisible={totalVisible}
        mayorGasto={mayorGasto}
        progreso={progreso}
        enMinimo={enMinimo}
        enMaximo={enMaximo}
        alReducir={() => ajustarPresupuesto(-AJUSTE_PRESUPUESTO)}
        alAumentar={() => ajustarPresupuesto(AJUSTE_PRESUPUESTO)}
      />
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
  etiqueta: { color: '#475569', fontSize: 16 },
});
