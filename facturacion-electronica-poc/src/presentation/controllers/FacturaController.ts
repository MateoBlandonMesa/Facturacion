/**
 * CAPA DE PRESENTACIÓN - Controlador
 */

import { Request, Response } from 'express';
import { FacturaService } from '../../application/FacturaService';

export function createFacturaController(facturaService: FacturaService) {
  return {
    async list(_req: Request, res: Response) {
      const facturas = await facturaService.listFacturas();
      res.json({ facturas });
    },
    async getById(req: Request, res: Response) {
      const factura = await facturaService.getFactura(req.params.id);
      if (!factura) return res.status(404).json({ error: 'Factura no encontrada' });
      res.json(factura);
    },
    async create(req: Request, res: Response) {
      try {
        const factura = await facturaService.createFactura(req.body);
        res.status(201).json(factura);
      } catch (e) {
        res.status(400).json({ error: (e as Error).message });
      }
    },
    async emitir(req: Request, res: Response) {
      const factura = await facturaService.emitirFactura(req.params.id);
      if (!factura) return res.status(404).json({ error: 'Factura no encontrada o ya emitida' });
      res.json(factura);
    },
    async downloadPdf(req: Request, res: Response) {
      try {
        const buffer = await facturaService.generatePdf(req.params.id);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="factura-${req.params.id}.pdf"`);
        res.send(buffer);
      } catch (e) {
        res.status(404).json({ error: (e as Error).message });
      }
    },
    async downloadXml(req: Request, res: Response) {
      try {
        const xml = await facturaService.generateXml(req.params.id);
        res.setHeader('Content-Type', 'application/xml');
        res.setHeader('Content-Disposition', `attachment; filename="factura-${req.params.id}.xml"`);
        res.send(xml);
      } catch (e) {
        res.status(404).json({ error: (e as Error).message });
      }
    },
  };
}
