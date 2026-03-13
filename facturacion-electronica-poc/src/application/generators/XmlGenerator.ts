/**
 * CAPA DE APLICACIÓN
 * Generación de factura en XML (formato factura electrónica para intercambio).
 */

import { Factura } from '../../domain/Factura';
import { Cliente } from '../../domain/Cliente';

function escapeXml(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateFacturaXml(
  factura: Factura,
  emisor: Cliente,
  receptor: Cliente
): string {
  const enc = escapeXml;
  const lines: string[] = [];
  lines.push('<?xml version="1.0" encoding="UTF-8"?>');
  lines.push('<FacturaElectronica xmlns="http://www.dian.gov.co/contratos/facturaelectronica/v1">');
  lines.push('  <Encabezado>');
  lines.push(`    <Numero>${enc(factura.numero)}</Numero>`);
  lines.push(`    <Fecha>${enc(factura.fecha)}</Fecha>`);
  lines.push(`    <Estado>${enc(factura.estado)}</Estado>`);
  lines.push(`    <Moneda>${enc(factura.moneda)}</Moneda>`);
  lines.push('  </Encabezado>');
  lines.push('  <Emisor>');
  lines.push(`    <TipoDocumento>${enc(emisor.tipoDocumento)}</TipoDocumento>`);
  lines.push(`    <NumeroDocumento>${enc(emisor.numeroDocumento)}</NumeroDocumento>`);
  lines.push(`    <Nombre>${enc(emisor.nombre)}</Nombre>`);
  lines.push(`    <Direccion>${enc(emisor.direccion)}</Direccion>`);
  lines.push(`    <Email>${enc(emisor.email)}</Email>`);
  lines.push('  </Emisor>');
  lines.push('  <Receptor>');
  lines.push(`    <TipoDocumento>${enc(receptor.tipoDocumento)}</TipoDocumento>`);
  lines.push(`    <NumeroDocumento>${enc(receptor.numeroDocumento)}</NumeroDocumento>`);
  lines.push(`    <Nombre>${enc(receptor.nombre)}</Nombre>`);
  lines.push(`    <Direccion>${enc(receptor.direccion)}</Direccion>`);
  lines.push(`    <Email>${enc(receptor.email)}</Email>`);
  lines.push('  </Receptor>');
  lines.push('  <Lineas>');
  for (const linea of factura.lineas) {
    lines.push('    <Linea>');
    lines.push(`      <Descripcion>${enc(linea.descripcion)}</Descripcion>`);
    lines.push(`      <Cantidad>${linea.cantidad}</Cantidad>`);
    lines.push(`      <Unidad>${enc(linea.unidad)}</Unidad>`);
    lines.push(`      <PrecioUnitario>${linea.precioUnitario}</PrecioUnitario>`);
    lines.push(`      <Subtotal>${linea.subtotal}</Subtotal>`);
    lines.push('    </Linea>');
  }
  lines.push('  </Lineas>');
  lines.push('  <Totales>');
  lines.push(`    <Subtotal>${factura.subtotal}</Subtotal>`);
  lines.push(`    <ImpuestoPorcentaje>${factura.impuestoPorcentaje}</ImpuestoPorcentaje>`);
  lines.push(`    <ImpuestoValor>${factura.impuestoValor}</ImpuestoValor>`);
  lines.push(`    <Total>${factura.total}</Total>`);
  lines.push('  </Totales>');
  lines.push('</FacturaElectronica>');
  return lines.join('\n');
}
