import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { CATEGORIAS, NOMBRES_CATEGORIAS } from '../data/gastos';
import type { Categoria } from '../types/Gasto';

type PropsFormularioGasto = {
  descripcion: string;
  montoTexto: string;
  categoria: Categoria;
  errorDescripcion: string;
  errorMonto: string;
  deshabilitado: boolean;
  alCambiarDescripcion: (texto: string) => void;
  alCambiarMonto: (texto: string) => void;
  alCambiarCategoria: (categoria: Categoria) => void;
  alAgregar: () => void;
};

export default function FormularioGasto({
  descripcion, montoTexto, categoria, errorDescripcion, errorMonto, deshabilitado,
  alCambiarDescripcion, alCambiarMonto, alCambiarCategoria, alAgregar,
}: PropsFormularioGasto) {
  return (
    <View style={estilos.formulario}>
      <Text accessibilityRole="header" style={estilos.titulo}>Nuevo gasto</Text>
      <View style={estilos.campo}>
        <Text style={estilos.etiqueta}>Descripción</Text>
        <TextInput
          accessibilityLabel="Descripción"
          value={descripcion}
          onChangeText={alCambiarDescripcion}
          style={[estilos.entrada, !!errorDescripcion && estilos.entradaInvalida]}
        />
        {!!errorDescripcion && <Text style={estilos.error}>{errorDescripcion}</Text>}
      </View>
      <View style={estilos.campo}>
        <Text style={estilos.etiqueta}>Monto (L)</Text>
        <TextInput
          accessibilityLabel="Monto en lempiras"
          inputMode="decimal"
          value={montoTexto}
          onChangeText={alCambiarMonto}
          style={[estilos.entrada, !!errorMonto && estilos.entradaInvalida]}
        />
        {!!errorMonto && <Text style={estilos.error}>{errorMonto}</Text>}
      </View>
      <View style={estilos.campo}>
        <Text style={estilos.etiqueta}>Categoría</Text>
        <View style={estilos.categorias}>
          {CATEGORIAS.map((opcion) => {
            const seleccionada = opcion === categoria;
            return (
              <Pressable
                key={opcion}
                accessibilityRole="button"
                accessibilityLabel={`Categoría: ${NOMBRES_CATEGORIAS[opcion]}`}
                accessibilityState={{ selected: seleccionada }}
                onPress={() => alCambiarCategoria(opcion)}
                style={[estilos.opcion, seleccionada && estilos.opcionActiva]}
              >
                <Text style={[estilos.etiqueta, seleccionada && estilos.textoBoton]}>
                  {NOMBRES_CATEGORIAS[opcion]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: deshabilitado }}
        disabled={deshabilitado}
        onPress={alAgregar}
        style={[estilos.agregar, deshabilitado && estilos.agregarDeshabilitado]}
      >
        <Text style={estilos.textoBoton}>Agregar gasto</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  formulario: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, gap: 12 },
  titulo: { color: '#192B43', fontSize: 20, fontWeight: '700' },
  campo: { gap: 6 },
  etiqueta: { color: '#334155', fontSize: 16 },
  entrada: {
    minHeight: 48, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8,
    borderWidth: 1, borderColor: '#64748B', color: '#192B43', fontSize: 16,
  },
  entradaInvalida: { borderColor: '#991B1B' },
  error: { color: '#991B1B', fontSize: 14 },
  categorias: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcion: {
    minHeight: 48, paddingHorizontal: 12, justifyContent: 'center',
    borderRadius: 8, backgroundColor: '#E2E8F0',
  },
  opcionActiva: { backgroundColor: '#1D4F91' },
  agregar: {
    minHeight: 48, justifyContent: 'center', alignItems: 'center',
    borderRadius: 8, backgroundColor: '#1D4F91', padding: 8,
  },
  agregarDeshabilitado: { backgroundColor: '#69788D' },
  textoBoton: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
