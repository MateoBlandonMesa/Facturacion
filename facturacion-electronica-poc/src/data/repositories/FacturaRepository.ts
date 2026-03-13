/**
 * CAPA DE DATOS - Repositorio
 * Acceso a facturas y líneas en PostgreSQL (Neon).
 */

import { Factura, LineItem } from '../../domain/Factura';
import { pool } from '../database';

function rowToLineItem(row: Record<string, unknown>): LineItem {
  return {
    id: row.id as string,
    descripcion: row.descripcion as string,
    cantidad: Number(row.cantidad),
    unidad: row.unidad as string,
    precioUnitario: Number(row.precio_unitario),
    subtotal: Number(row.subtotal),
  };
}

function rowToFactura(row: Record<string, unknown>, lineas: LineItem[]): Factura {
  return {
    id: row.id as string,
    numero: row.numero as string,
    fecha: (row.fecha as Date)?.toISOString?.()?.slice(0, 10) ?? String(row.fecha),
    estado: row.estado as Factura['estado'],
    emisorId: row.emisor_id as string,
    receptorId: row.receptor_id as string,
    subtotal: Number(row.subtotal),
    impuestoPorcentaje: Number(row.impuesto_porcentaje),
    impuestoValor: Number(row.impuesto_valor),
    total: Number(row.total),
    moneda: row.moneda as string,
    lineas,
    createdAt: (row.created_at as Date)?.toISOString?.() ?? String(row.created_at),
    updatedAt: (row.updated_at as Date)?.toISOString?.() ?? String(row.updated_at),
  };
}

export class FacturaRepository {
  async findAll(): Promise<Factura[]> {
    const { rows } = await pool.query('SELECT * FROM facturas ORDER BY fecha DESC');
    const result: Factura[] = [];
    for (const row of rows) {
      const lineas = await this.findLineasByFacturaId(row.id as string);
      result.push(rowToFactura(row as Record<string, unknown>, lineas));
    }
    return result;
  }

  async findById(id: string): Promise<Factura | null> {
    const { rows } = await pool.query('SELECT * FROM facturas WHERE id = $1', [id]);
    const row = rows[0];
    if (!row) return null;
    const lineas = await this.findLineasByFacturaId(id);
    return rowToFactura(row as Record<string, unknown>, lineas);
  }

  async findLineasByFacturaId(facturaId: string): Promise<LineItem[]> {
    const { rows } = await pool.query('SELECT * FROM factura_lineas WHERE factura_id = $1 ORDER BY id', [facturaId]);
    return rows.map((r) => rowToLineItem(r as Record<string, unknown>));
  }

  async save(factura: Factura): Promise<Factura> {
    const now = new Date().toISOString();
    await pool.query(
      `INSERT INTO facturas (id, numero, fecha, estado, emisor_id, receptor_id, subtotal, impuesto_porcentaje, impuesto_valor, total, moneda, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       ON CONFLICT (id) DO UPDATE SET
         numero = EXCLUDED.numero,
         fecha = EXCLUDED.fecha,
         estado = EXCLUDED.estado,
         emisor_id = EXCLUDED.emisor_id,
         receptor_id = EXCLUDED.receptor_id,
         subtotal = EXCLUDED.subtotal,
         impuesto_porcentaje = EXCLUDED.impuesto_porcentaje,
         impuesto_valor = EXCLUDED.impuesto_valor,
         total = EXCLUDED.total,
         moneda = EXCLUDED.moneda,
         updated_at = EXCLUDED.updated_at`,
      [
        factura.id,
        factura.numero,
        factura.fecha,
        factura.estado,
        factura.emisorId,
        factura.receptorId,
        factura.subtotal,
        factura.impuestoPorcentaje,
        factura.impuestoValor,
        factura.total,
        factura.moneda,
        factura.createdAt || now,
        factura.updatedAt || now,
      ]
    );

    await pool.query('DELETE FROM factura_lineas WHERE factura_id = $1', [factura.id]);
    for (const linea of factura.lineas) {
      await pool.query(
        `INSERT INTO factura_lineas (id, factura_id, descripcion, cantidad, unidad, precio_unitario, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [linea.id, factura.id, linea.descripcion, linea.cantidad, linea.unidad, linea.precioUnitario, linea.subtotal]
      );
    }
    return factura;
  }

  async getNextNumero(): Promise<string> {
    const { rows } = await pool.query(
      `SELECT numero FROM facturas WHERE numero ~ '^FE-[0-9]+$'
       ORDER BY CAST(REPLACE(numero, 'FE-', '') AS INTEGER) DESC LIMIT 1`
    );
    const row = rows[0];
    if (!row) return 'FE-00001';
    const n = parseInt(String(row.numero).replace('FE-', ''), 10);
    return 'FE-' + String(n + 1).padStart(5, '0');
  }
}
