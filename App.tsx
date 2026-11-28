import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import FilaGasto from './src/components/FilaGasto';
import FiltrosCategoria from './src/components/FiltrosCategoria';
import FormularioGasto from './src/components/FormularioGasto';
import ResumenGastos from './src/components/ResumenGastos';
import { CATEGORIAS, GASTOS_INICIALES } from './src/data/gastos';
import type { Categoria, FiltroCategoria, Gasto, GastoEliminado, MayorGasto, ProgresoPresupuesto } from './src/types/Gasto';

const PRESUPUESTO_MINIMO = 500;
const PRESUPUESTO_MAXIMO = 5000;
const AJUSTE_PRESUPUESTO = 100;

type RegistroGastos = { gastos: Gasto[]; siguienteId: number };

function coincideDescripcion(gasto: Gasto, descripcion: string, categoria: Categoria) {
  return gasto.categoria === categoria && gasto.descripcion.trim().toLowerCase() === descripcion.toLowerCase();
}

function sumarMontos(gastos: Gasto[]) {
  return gastos.reduce((centavos, gasto) => centavos + Math.round(gasto.monto * 100), 0) / 100;
}

export default function App() {
  const [{ gastos }, establecerRegistro] = useState<RegistroGastos>(() => ({
    gastos: GASTOS_INICIALES,
    siguienteId: Math.max(...GASTOS_INICIALES.map((gasto) => gasto.id)) + 1,
  }));
  const [presupuesto, establecerPresupuesto] = useState<number>(1500);
  const [filtroCategoria, establecerFiltroCategoria] = useState<FiltroCategoria>('todas');
  const [soloPendientes, establecerSoloPendientes] = useState<boolean>(false);
  const [cargando, establecerCargando] = useState<boolean>(true);
  const [gastoEliminado, establecerGastoEliminado] = useState<GastoEliminado | null>(null);
  const [descripcion, establecerDescripcion] = useState<string>('');
  const [montoTexto, establecerMontoTexto] = useState<string>('');
  const [categoriaNueva, establecerCategoriaNueva] = useState<Categoria>('comida');
  const [descripcionEditada, establecerDescripcionEditada] = useState<boolean>(false);
  const [montoEditado, establecerMontoEditado] = useState<boolean>(false);

  useEffect(() => {
    const temporizador = setTimeout(() => establecerCargando(false), 1500);
    return () => clearTimeout(temporizador);
  }, []);

  useEffect(() => {
    if (gastoEliminado === null) return;

    const temporizador = setTimeout(() => {
      establecerGastoEliminado((actual) => actual === gastoEliminado ? null : actual);
    }, 5000);
    return () => clearTimeout(temporizador);
  }, [gastoEliminado]);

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

  const descripcionLimpia = descripcion.trim();
  const montoLimpio = montoTexto.trim();
  const monto = Number(montoLimpio.replace(',', '.'));
  const montoValido = /^\d+(?:[.,]\d{1,2})?$/.test(montoLimpio) && Number.isFinite(monto) && monto > 0;

  let errorDescripcion = '';
  if (descripcionLimpia.length < 3) {
    errorDescripcion = 'Escribe al menos 3 caracteres.';
  } else if (gastos.some((gasto) => coincideDescripcion(gasto, descripcionLimpia, categoriaNueva))) {
    errorDescripcion = 'Ya existe un gasto con esa descripción en esta categoría.';
  } else if (gastoEliminado && coincideDescripcion(gastoEliminado.gasto, descripcionLimpia, categoriaNueva)) {
    errorDescripcion = 'Puedes restaurar este gasto con Deshacer cuando el aviso está activo.';
  }
  const errorMonto = montoValido ? '' : 'Ingresa un monto mayor que cero con hasta 2 decimales.';
  const formularioValido = !errorDescripcion && montoValido;

  function cambiarDescripcion(texto: string) {
    establecerDescripcion(texto);
    establecerDescripcionEditada(true);
  }

  function cambiarMonto(texto: string) {
    establecerMontoTexto(texto);
    establecerMontoEditado(true);
  }

  function agregarGasto() {
    if (!formularioValido) return;

    establecerRegistro((anterior) => {
      if (anterior.gastos.some((gasto) => coincideDescripcion(gasto, descripcionLimpia, categoriaNueva))) {
        return anterior;
      }
      const nuevoGasto: Gasto = {
        id: anterior.siguienteId,
        descripcion: descripcionLimpia,
        monto,
        categoria: categoriaNueva,
        pagado: false,
      };
      return { gastos: [nuevoGasto, ...anterior.gastos], siguienteId: anterior.siguienteId + 1 };
    });

    establecerDescripcion('');
    establecerMontoTexto('');
    establecerCategoriaNueva('comida');
    establecerDescripcionEditada(false);
    establecerMontoEditado(false);
    if (filtroCategoria !== 'todas' && filtroCategoria !== categoriaNueva) {
      establecerFiltroCategoria('todas');
    }
  }

  function ajustarPresupuesto(ajuste: number) {
    establecerPresupuesto((anterior) =>
      Math.min(PRESUPUESTO_MAXIMO, Math.max(PRESUPUESTO_MINIMO, anterior + ajuste)),
    );
  }

  function alternarPago(id: number) {
    establecerRegistro((anterior) => ({
      ...anterior,
      gastos: anterior.gastos.map((gasto) => gasto.id === id ? { ...gasto, pagado: !gasto.pagado } : gasto),
    }));
  }

  function eliminarGasto(id: number) {
    const posicion = gastos.findIndex((gasto) => gasto.id === id);
    const gasto = gastos[posicion];
    if (!gasto) return;

    // El siguiente gasto conserva el lugar original aunque se agreguen gastos al inicio.
    establecerGastoEliminado({ gasto, idSiguiente: gastos[posicion + 1]?.id ?? null });
    establecerRegistro((anterior) => ({
      ...anterior,
      gastos: anterior.gastos.filter((gasto) => gasto.id !== id),
    }));
  }

  function deshacerEliminacion() {
    if (gastoEliminado === null) return;

    const { gasto, idSiguiente } = gastoEliminado;
    establecerRegistro((anterior) => {
      const anteriores = anterior.gastos;
      if (anteriores.some((existente) => existente.id === gasto.id)) return anterior;

      const indiceSiguiente = anteriores.findIndex((existente) => existente.id === idSiguiente);
      const posicion = indiceSiguiente === -1 ? anteriores.length : indiceSiguiente;
      return { ...anterior, gastos: [...anteriores.slice(0, posicion), gasto, ...anteriores.slice(posicion)] };
    });
    establecerGastoEliminado(null);
  }

  if (cargando) {
    return (
      <View style={[estilos.pantalla, estilos.carga]}>
        <ActivityIndicator size="large" color="#1D4F91" />
        <Text style={estilos.etiqueta}>Cargando gastos…</Text>
      </View>
    );
  }

  return (
    <View style={estilos.pantalla}>
      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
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
        <FormularioGasto
          descripcion={descripcion}
          montoTexto={montoTexto}
          categoria={categoriaNueva}
          errorDescripcion={descripcionEditada ? errorDescripcion : ''}
          errorMonto={montoEditado ? errorMonto : ''}
          deshabilitado={!formularioValido}
          alCambiarDescripcion={cambiarDescripcion}
          alCambiarMonto={cambiarMonto}
          alCambiarCategoria={establecerCategoriaNueva}
          alAgregar={agregarGasto}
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
      {gastoEliminado && (
        <View style={estilos.pie}>
          <View style={estilos.aviso}>
            <Text accessibilityLiveRegion="polite" style={estilos.textoAviso}>
              Se eliminó «{gastoEliminado.gasto.descripcion}».
            </Text>
            <Pressable accessibilityRole="button" onPress={deshacerEliminacion} style={estilos.deshacer}>
              <Text style={estilos.textoDeshacer}>Deshacer</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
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
  carga: { justifyContent: 'center', alignItems: 'center', gap: 12 },
  pie: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 32, alignItems: 'center' },
  aviso: {
    width: '100%',
    maxWidth: 512,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  textoAviso: { color: '#192B43', fontSize: 16, flexShrink: 1, paddingVertical: 8 },
  deshacer: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 8 },
  textoDeshacer: { color: '#1D4F91', fontSize: 16, fontWeight: '700' },
});
