/**
 * CAPA DE PRESENTACIÓN - Controlador
 */

import { Request, Response } from 'express';
import { ClienteService } from '../../application/ClienteService';

export function createClienteController(clienteService: ClienteService) {
  return {
    async list(_req: Request, res: Response) {
      const clientes = await clienteService.listClientes();
      res.json({ clientes });
    },
    async getById(req: Request, res: Response) {
      const cliente = await clienteService.getCliente(req.params.id);
      if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });
      res.json(cliente);
    },
    async create(req: Request, res: Response) {
      try {
        const { tipoDocumento, numeroDocumento, nombre, direccion, email, telefono } = req.body;
        if (!nombre || !numeroDocumento || !direccion || !email || !tipoDocumento) {
          return res.status(400).json({ error: 'Faltan: nombre, tipoDocumento, numeroDocumento, direccion, email' });
        }
        const cliente = await clienteService.createCliente({
          tipoDocumento,
          numeroDocumento,
          nombre,
          direccion,
          email,
          telefono: telefono || undefined,
        });
        res.status(201).json(cliente);
      } catch (e) {
        res.status(400).json({ error: (e as Error).message });
      }
    },
  };
}
