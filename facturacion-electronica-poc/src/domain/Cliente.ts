/**
 * CAPA DE DOMINIO
 * Entidad cliente (emisor o receptor de factura).
 */

export interface Cliente {
  id: string;
  tipoDocumento: 'NIT' | 'CC' | 'NIF' | 'RUC';
  numeroDocumento: string;
  nombre: string;
  direccion: string;
  email: string;
  telefono?: string;
}
