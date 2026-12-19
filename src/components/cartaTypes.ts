import type { Producto } from '../types/landing';

export interface WebCartItem {
  cartItemId: string;
  producto: Producto;
  cantidad: number;
  /** Mapa por índice de grupo de opción -> { [saborProductoId]: cantidad } */
  seleccionesPorGrupo: Record<number, Record<number, number>>;
  /** Mapa aplanado de { [saborProductoId]: cantidadTotalPorUnidad } */
  saboresCounts: Record<number, number>;
  /** Lista legible de chips: ej. [{ id: 544, nombre: 'Maki acevichado', count: 2 }] */
  saboresDetalle: { id: number; nombre: string; count: number }[];
  /** Productos fijos incluidos (ej. ['1L Maracuya']) */
  incluidosFijos: string[];
  observacion?: string;
}

export type OrderMode = 'DELIVERY' | 'RECOJO' | 'MESA';

export interface EstadoLocalLima {
  isOpen: boolean;
  manualMode: 'AUTO' | 'FORCED_OPEN' | 'FORCED_CLOSED';
  etiqueta: string;
  detalle: string;
  aperturaFmt: string;
  cierreFmt: string;
  horarioVentana: string;
}

export interface LastConfirmedOrder {
  savedAt: string;
  items: WebCartItem[];
  totalItems: number;
  subtotal: number;
  summary: string;
}
