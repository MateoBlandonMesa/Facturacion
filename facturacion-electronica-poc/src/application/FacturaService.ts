/**
 * CAPA DE APLICACIÓN (Lógica de negocio)
 * Servicio de facturación: crear facturas, listar, generar PDF y XML.
 */

import { Factura, LineItem } from '../domain/Factura';
import { FacturaRepository } from '../data/repositories/FacturaRepository';
import { ClienteRepository } from '../data/repositories/ClienteRepository';
import { generateFacturaPdf } from './generators/PdfGenerator';
import { generateFacturaXml } from './generators/XmlGenerator';

export interface CreateFacturaInput {
  emisorId: string;
  receptorId: string;
  lineas: { descripcion: string; cantidad: number; unidad?: string; precioUnitario: number }[];
  impuestoPorcentaje?: number;
  moneda?: string;
}

export class FacturaService {
  constructor(
    private facturaRepo: FacturaRepository,
    private clienteRepo: ClienteRepository
  ) {}

  async listFacturas(): Promise<Factura[]> {
    return this.facturaRepo.findAll();
  }

  async getFactura(id: string): Promise<Factura | null> {
    return this.facturaRepo.findById(id);
  }

  async createFactura(input: CreateFacturaInput): Promise<Factura> {
    const emisor = await this.clienteRepo.findById(input.emisorId);
    const receptor = await this.clienteRepo.findById(input.receptorId);
    if (!emisor) throw new Error('Emisor no encontrado');
    if (!receptor) throw new Error('Receptor no encontrado');

    const impuestoPorcentaje = input.impuestoPorcentaje ?? 19;
    const moneda = (input.moneda && ['COP', 'USD', 'EUR', 'GBP'].includes(input.moneda)) ? input.moneda : 'COP';
    const now = new Date().toISOString();
    const id = 'fac-' + Date.now();
    const numero = await this.facturaRepo.getNextNumero();

    const lineas: LineItem[] = input.lineas.map((l, i) => {
      const cantidad = l.cantidad;
      const precioUnitario = l.precioUnitario;
      const subtotal = Math.round(cantidad * precioUnitario * 100) / 100;
      return {
        id: `lin-${id}-${i}`,
        descripcion: l.descripcion,
        cantidad,
        unidad: l.unidad ?? 'UND',
        precioUnitario,
        subtotal,
      };
    });

    const subtotal = Math.round(lineas.reduce((s, l) => s + l.subtotal, 0) * 100) / 100;
    const impuestoValor = Math.round(subtotal * (impuestoPorcentaje / 100) * 100) / 100;
    const total = Math.round((subtotal + impuestoValor) * 100) / 100;

    const factura: Factura = {
      id,
      numero,
      fecha: now.slice(0, 10),
      estado: 'BORRADOR',
      emisorId: input.emisorId,
      receptorId: input.receptorId,
      subtotal,
      impuestoPorcentaje,
      impuestoValor,
      total,
      moneda,
      lineas,
      createdAt: now,
      updatedAt: now,
    };

    await this.facturaRepo.save(factura);
    return factura;
  }

  async emitirFactura(id: string): Promise<Factura | null> {
    const factura = await this.facturaRepo.findById(id);
    if (!factura || factura.estado === 'EMITIDA') return null;
    const emitida: Factura = { ...factura, estado: 'EMITIDA', updatedAt: new Date().toISOString() };
    await this.facturaRepo.save(emitida);
    return emitida;
  }

  async generatePdf(facturaId: string): Promise<Buffer> {
    const factura = await this.facturaRepo.findById(facturaId);
    if (!factura) throw new Error('Factura no encontrada');
    const emisor = await this.clienteRepo.findById(factura.emisorId);
    const receptor = await this.clienteRepo.findById(factura.receptorId);
    if (!emisor || !receptor) throw new Error('Emisor o receptor no encontrado');
    return generateFacturaPdf(factura, emisor, receptor);
  }

  async generateXml(facturaId: string): Promise<string> {
    const factura = await this.facturaRepo.findById(facturaId);
    if (!factura) throw new Error('Factura no encontrada');
    const emisor = await this.clienteRepo.findById(factura.emisorId);
    const receptor = await this.clienteRepo.findById(factura.receptorId);
    if (!emisor || !receptor) throw new Error('Emisor o receptor no encontrado');
    return generateFacturaXml(factura, emisor, receptor);
  }
}
