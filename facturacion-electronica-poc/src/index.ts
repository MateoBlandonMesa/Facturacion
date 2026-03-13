/**
 * Punto de entrada - Servidor Facturación Electrónica PoC
 * Base de datos: Neon (PostgreSQL) vía DATABASE_URL
 */

import './loadEnv';
import app from './presentation/app';
import { getDbInfo, ensureSchema } from './data/database';

const PORT = process.env.PORT || 3000;

async function main() {
  await ensureSchema();
  app.listen(PORT, () => {
    console.log(`
  📄 Facturación Electrónica - PoC (Neon PostgreSQL)
  -------------------------------------------------
  UI:    http://localhost:${PORT}
  API:   http://localhost:${PORT}/api
  BD:    ${getDbInfo()}
  -------------------------------------------------
  `);
  });
}

main().catch((err) => {
  console.error('Error al iniciar:', err);
  process.exit(1);
});
