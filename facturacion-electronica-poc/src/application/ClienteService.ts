/**
 * CAPA DE APLICACIÓN
 * Servicio de clientes (consulta para emisor/receptor en facturas).
 */

import { Cliente } from '../domain/Cliente';
import { ClienteRepository } from '../data/repositories/ClienteRepository';

export class ClienteService {
  constructor(private clienteRepo: ClienteRepository) {}

  async listClientes(): Promise<Cliente[]> {
    return this.clienteRepo.findAll();
  }

  async getCliente(id: string): Promise<Cliente | null> {
    return this.clienteRepo.findById(id);
  }

  async createCliente(input: Omit<Cliente, 'id'>): Promise<Cliente> {
    const id = 'cli-' + Date.now();
    const cliente: Cliente = { ...input, id };
    await this.clienteRepo.save(cliente);
    return cliente;
  }
}
