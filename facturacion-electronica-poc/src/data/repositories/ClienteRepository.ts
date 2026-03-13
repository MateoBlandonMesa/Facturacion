/**
 * CAPA DE DATOS - Repositorio
 * Acceso a clientes en PostgreSQL (Neon).
 */

import { Cliente } from '../../domain/Cliente';
import { pool } from '../database';

function rowToCliente(row: Record<string, unknown>): Cliente {
  return {
    id: row.id as string,
    tipoDocumento: row.tipo_documento as Cliente['tipoDocumento'],
    numeroDocumento: row.numero_documento as string,
    nombre: row.nombre as string,
    direccion: row.direccion as string,
    email: row.email as string,
    telefono: row.telefono as string | undefined,
  };
}

export class ClienteRepository {
  async findAll(): Promise<Cliente[]> {
    const { rows } = await pool.query('SELECT * FROM clientes ORDER BY nombre');
    return rows.map((row) => rowToCliente(row as Record<string, unknown>));
  }

  async findById(id: string): Promise<Cliente | null> {
    const { rows } = await pool.query('SELECT * FROM clientes WHERE id = $1', [id]);
    const row = rows[0];
    return row ? rowToCliente(row as Record<string, unknown>) : null;
  }

  async save(cliente: Cliente): Promise<Cliente> {
    await pool.query(
      `INSERT INTO clientes (id, tipo_documento, numero_documento, nombre, direccion, email, telefono)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO UPDATE SET
         tipo_documento = EXCLUDED.tipo_documento,
         numero_documento = EXCLUDED.numero_documento,
         nombre = EXCLUDED.nombre,
         direccion = EXCLUDED.direccion,
         email = EXCLUDED.email,
         telefono = EXCLUDED.telefono`,
      [cliente.id, cliente.tipoDocumento, cliente.numeroDocumento, cliente.nombre, cliente.direccion, cliente.email, cliente.telefono ?? null]
    );
    return cliente;
  }
}
