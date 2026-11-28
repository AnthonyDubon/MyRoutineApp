export type Categoria = 'comida' | 'transporte' | 'ocio' | 'estudio';

export type FiltroCategoria = 'todas' | Categoria;

export type Gasto = {
  id: number;
  descripcion: string;
  categoria: Categoria;
  monto: number;
  pagado: boolean;
};

export type MayorGasto = { categoria: Categoria; monto: number };

export type ProgresoPresupuesto = {
  porcentaje: number;
  ancho: number;
  color: 'verde' | 'amarillo' | 'rojo';
  excedente: number;
};
