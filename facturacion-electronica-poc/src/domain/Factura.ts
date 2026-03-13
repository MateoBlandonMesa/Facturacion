/**
 * CAPA DE DOMINIO
 * Entidad factura electrónica.
 */

export interface LineItem {
  id: string;
  descripcion: string;
  cantidad: number;
  unidad: string;
  precioUnitario: number;
  subtotal: number;
}

export interface Factura {
  id: string;
  numero: string;
  fecha: string; // ISO
  estado: 'BORRADOR' | 'EMITIDA';
  emisorId: string;
  receptorId: string;
  subtotal: number;
  impuestoPorcentaje: number;
  impuestoValor: number;
  total: number;
  moneda: string;
  lineas: LineItem[];
  createdAt: string;
  updatedAt: string;
}
