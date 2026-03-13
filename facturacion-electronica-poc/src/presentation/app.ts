/**
 * CAPA DE PRESENTACIÓN
 * Express: rutas API y servir UI estática.
 */

import express from 'express';
import path from 'path';
import { ClienteRepository } from '../data/repositories/ClienteRepository';
import { FacturaRepository } from '../data/repositories/FacturaRepository';
import { ClienteService } from '../application/ClienteService';
import { FacturaService } from '../application/FacturaService';
import { createClienteController } from './controllers/ClienteController';
import { createFacturaController } from './controllers/FacturaController';

const clienteRepo = new ClienteRepository();
const facturaRepo = new FacturaRepository();
const clienteService = new ClienteService(clienteRepo);
const facturaService = new FacturaService(facturaRepo, clienteRepo);

const clienteController = createClienteController(clienteService);
const facturaController = createFacturaController(facturaService);

const app = express();
app.use(express.json());

const publicPath = path.resolve(process.cwd(), 'public');
app.use(express.static(publicPath));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', app: 'Facturación Electrónica PoC' }));

app.get('/api/clientes', clienteController.list);
app.post('/api/clientes', clienteController.create);
app.get('/api/clientes/:id', clienteController.getById);

app.get('/api/facturas', facturaController.list);
app.get('/api/facturas/:id', facturaController.getById);
app.post('/api/facturas', facturaController.create);
app.post('/api/facturas/:id/emitir', facturaController.emitir);
app.get('/api/facturas/:id/pdf', facturaController.downloadPdf);
app.get('/api/facturas/:id/xml', facturaController.downloadXml);

app.get('/', (_req, res) => res.sendFile(path.join(publicPath, 'index.html')));

export default app;
