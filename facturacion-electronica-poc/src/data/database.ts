/**
 * CAPA DE DATOS
 * Conexión a PostgreSQL (Neon u otro proveedor) vía variable DATABASE_URL.
 */

import { Pool } from 'pg';

function getConnectionString(): string {
  const url = process.env.DATABASE_URL;
  if (!url || typeof url !== 'string' || url.trim() === '') {
    throw new Error(
      'DATABASE_URL no está definida. Crea un archivo .env en la raíz del proyecto (carpeta facturacion-electronica-poc) con: DATABASE_URL=postgresql://...'
    );
  }
  return url.trim();
}

const DATABASE_URL = getConnectionString();

export const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: DATABASE_URL.includes('neon.tech') || DATABASE_URL.includes('sslmode=require')
    ? { rejectUnauthorized: false }
    : undefined,
});

export function getDbInfo(): string {
  if (!DATABASE_URL) return 'No configurada (usa .env)';
  try {
    const u = new URL(DATABASE_URL);
    return `${u.hostname} (PostgreSQL)`;
  } catch {
    return 'PostgreSQL';
  }
}

/**
 * Crea tablas y datos iniciales si no existen.
 */
export async function ensureSchema(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS clientes (
        id VARCHAR(36) PRIMARY KEY,
        tipo_documento VARCHAR(10) NOT NULL,
        numero_documento VARCHAR(32) NOT NULL,
        nombre VARCHAR(255) NOT NULL,
        direccion TEXT NOT NULL,
        email VARCHAR(255) NOT NULL,
        telefono VARCHAR(32)
      );
      CREATE TABLE IF NOT EXISTS facturas (
        id VARCHAR(36) PRIMARY KEY,
        numero VARCHAR(32) NOT NULL UNIQUE,
        fecha DATE NOT NULL,
        estado VARCHAR(20) NOT NULL DEFAULT 'BORRADOR',
        emisor_id VARCHAR(36) NOT NULL REFERENCES clientes(id),
        receptor_id VARCHAR(36) NOT NULL REFERENCES clientes(id),
        subtotal DECIMAL(14,2) NOT NULL,
        impuesto_porcentaje DECIMAL(5,2) NOT NULL,
        impuesto_valor DECIMAL(14,2) NOT NULL,
        total DECIMAL(14,2) NOT NULL,
        moneda VARCHAR(6) NOT NULL DEFAULT 'COP',
        created_at TIMESTAMPTZ NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS factura_lineas (
        id VARCHAR(64) PRIMARY KEY,
        factura_id VARCHAR(36) NOT NULL REFERENCES facturas(id) ON DELETE CASCADE,
        descripcion TEXT NOT NULL,
        cantidad DECIMAL(14,4) NOT NULL,
        unidad VARCHAR(10) NOT NULL DEFAULT 'UND',
        precio_unitario DECIMAL(14,2) NOT NULL,
        subtotal DECIMAL(14,2) NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_facturas_fecha ON facturas(fecha);
      CREATE INDEX IF NOT EXISTS idx_facturas_estado ON facturas(estado);
      CREATE INDEX IF NOT EXISTS idx_factura_lineas_factura ON factura_lineas(factura_id);
    `);

    const { rows: [{ count: countClientes }] } = await client.query<{ count: string }>('SELECT COUNT(*)::text as count FROM clientes');
    if (parseInt(countClientes, 10) === 0) {
      const clientesSeed = [
        ['cli-001', 'NIT', '900.123.456-7', 'Mi Empresa SAS', 'Calle 100 #15-20, Bogotá', 'contacto@miempresa.com', '+57 1 1234567'],
        ['cli-002', 'CC', '52.123.456', 'Juan Pérez', 'Carrera 50 #80-10', 'juan@email.com', null],
        ['cli-003', 'NIT', '800.111.222-3', 'Cliente Corp', 'Av. 68 #100-50', 'facturacion@cliente.com', null],
        ['cli-004', 'CC', '79.456.789-1', 'Mateo Blandón', 'Calle 85 #12-30, Medellín', 'mateo.blandon@email.com', '+57 300 1234567'],
        ['cli-005', 'NIT', '901.555.777-9', 'Kandell Wealth Corp', 'Torre Empresarial Piso 20, Bogotá', 'facturacion@kandellwealth.com', '+57 1 5550100'],
        ['cli-006', 'NIT', '890.200.100-2', 'Luxury Motors SA', 'Zona Franca, Barranquilla', 'ventas@luxurymotors.com', null],
        ['cli-007', 'CC', '98.765.432', 'María García', 'Av. 19 #120-45, Cali', 'maria.garcia@email.com', null],
      ];
      for (const row of clientesSeed) {
        await client.query(
          `INSERT INTO clientes (id, tipo_documento, numero_documento, nombre, direccion, email, telefono) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          row
        );
      }
    }

    const clientesExtra = [
      ['cli-004', 'CC', '79.456.789-1', 'Mateo Blandón', 'Calle 85 #12-30, Medellín', 'mateo.blandon@email.com', '+57 300 1234567'],
      ['cli-005', 'NIT', '901.555.777-9', 'Kandell Wealth Corp', 'Torre Empresarial Piso 20, Bogotá', 'facturacion@kandellwealth.com', '+57 1 5550100'],
      ['cli-006', 'NIT', '890.200.100-2', 'Luxury Motors SA', 'Zona Franca, Barranquilla', 'ventas@luxurymotors.com', null],
      ['cli-007', 'CC', '98.765.432', 'María García', 'Av. 19 #120-45, Cali', 'maria.garcia@email.com', null],
    ];
    for (const row of clientesExtra) {
      await client.query(
        `INSERT INTO clientes (id, tipo_documento, numero_documento, nombre, direccion, email, telefono) VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING`,
        row
      );
    }

    const { rows: [{ exists: seedExists }] } = await client.query<{ exists: boolean }>(
      "SELECT EXISTS(SELECT 1 FROM facturas WHERE id = 'fac-seed-1') as exists"
    );
    if (!seedExists) {
      const now = new Date().toISOString();
      const facturasSeed = [
        { id: 'fac-seed-1', numero: 'FE-00001', fecha: '2024-01-15', estado: 'EMITIDA', emisor_id: 'cli-005', receptor_id: 'cli-004', subtotal: 125000, impuesto_p: 19, impuesto_v: 23750, total: 148750, moneda: 'USD' },
        { id: 'fac-seed-2', numero: 'FE-00002', fecha: '2024-02-01', estado: 'EMITIDA', emisor_id: 'cli-001', receptor_id: 'cli-005', subtotal: 850000, impuesto_p: 19, impuesto_v: 161500, total: 1011500, moneda: 'USD' },
        { id: 'fac-seed-3', numero: 'FE-00003', fecha: '2024-02-10', estado: 'BORRADOR', emisor_id: 'cli-005', receptor_id: 'cli-002', subtotal: 3200000, impuesto_p: 19, impuesto_v: 608000, total: 3808000, moneda: 'USD' },
      ];
      for (const f of facturasSeed) {
        await client.query(
          `INSERT INTO facturas (id, numero, fecha, estado, emisor_id, receptor_id, subtotal, impuesto_porcentaje, impuesto_valor, total, moneda, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
          [f.id, f.numero, f.fecha, f.estado, f.emisor_id, f.receptor_id, f.subtotal, f.impuesto_p, f.impuesto_v, f.total, f.moneda, now, now]
        );
      }
      const lineasSeed = [
        ['lin-seed-1-0', 'fac-seed-1', 'Rolex Submariner Date', 1, 'UND', 12500, 12500],
        ['lin-seed-1-1', 'fac-seed-1', 'Lingote de oro 1 kg', 1, 'UND', 65000, 65000],
        ['lin-seed-1-2', 'fac-seed-1', 'Set monedas de plata (10 ud)', 2, 'SET', 13750, 27500],
        ['lin-seed-2-0', 'fac-seed-2', 'Camioneta Lamborghini Urus', 1, 'UND', 250000, 250000],
        ['lin-seed-2-1', 'fac-seed-2', 'Ferrari SF90 Stradale', 2, 'UND', 300000, 600000],
        ['lin-seed-3-0', 'fac-seed-3', 'Yate 50 pies', 1, 'UND', 1200000, 1200000],
        ['lin-seed-3-1', 'fac-seed-3', 'Jet privado (arrendamiento 1 año)', 1, 'UND', 2000000, 2000000],
      ];
      for (const l of lineasSeed) {
        await client.query(
          `INSERT INTO factura_lineas (id, factura_id, descripcion, cantidad, unidad, precio_unitario, subtotal) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          l
        );
      }
    }
  } finally {
    client.release();
  }
}
