/**
 * Carga .env desde la raíz del proyecto antes de que se cargue cualquier otro módulo.
 * Debe ser el primer import en index.ts.
 */
import path from 'path';
import { config } from 'dotenv';

config({ path: path.resolve(__dirname, '..', '.env') });
