/**
 * CAPA DE APLICACIÓN
 * Generación de factura en PDF con diseño exclusivo (tonos lujo y riqueza).
 */

import PDFDocument from 'pdfkit';
import { Factura } from '../../domain/Factura';
import { Cliente } from '../../domain/Cliente';

const COLORS = {
  bgHeader: '#0d1b2a',
  bgSub: '#1a2a3e',
  gold: '#c9a227',
  goldLight: '#e8d5a3',
  goldDark: '#9a7b0a',
  textOnDark: '#f5f5f5',
  textMuted: '#6b7280',
  textBody: '#1f2937',
  border: '#d4af37',
  rowAlt: '#f8f6f0',
};

export function generateFacturaPdf(
  factura: Factura,
  emisor: Cliente,
  receptor: Cliente
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 0, size: 'A4' });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const pageWidth = 595;
    const margin = 40;
    const contentWidth = pageWidth - margin * 2;

    // —— Franja superior (header) ——
    doc.rect(0, 0, pageWidth, 72).fill(COLORS.bgHeader);
    doc.fillColor(COLORS.goldLight).fontSize(22).font('Helvetica-Bold');
    doc.text('FACTURA ELECTRÓNICA', margin, 22, { width: contentWidth, align: 'center' });
    doc.fillColor(COLORS.textOnDark).fontSize(10).font('Helvetica');
    doc.text(`Nº ${factura.numero}  ·  ${factura.fecha.slice(0, 10)}  ·  ${factura.estado}`, margin, 48, { width: contentWidth, align: 'center' });
    doc.moveTo(0, 72).lineTo(pageWidth, 72).strokeColor(COLORS.border).lineWidth(1.5).stroke();

    let y = 88;

    // —— Emisor y receptor en dos columnas ——
    const colLeft = margin;
    const colRight = margin + contentWidth / 2 + 12;
    const halfW = contentWidth / 2 - 14;

    doc.fillColor(COLORS.goldDark).fontSize(9).font('Helvetica-Bold');
    doc.text('EMISOR', colLeft, y);
    doc.text('RECEPTOR', colRight, y);
    y += 12;

    doc.fillColor(COLORS.textBody).fontSize(9).font('Helvetica');
    doc.text(emisor.nombre, colLeft, y, { width: halfW });
    doc.text(receptor.nombre, colRight, y, { width: halfW });
    y += 12;
    doc.text(`${emisor.tipoDocumento} ${emisor.numeroDocumento}`, colLeft, y, { width: halfW });
    doc.text(`${receptor.tipoDocumento} ${receptor.numeroDocumento}`, colRight, y, { width: halfW });
    y += 12;
    doc.text(emisor.direccion, colLeft, y, { width: halfW });
    doc.text(receptor.direccion, colRight, y, { width: halfW });
    y += 12;
    doc.text(emisor.email, colLeft, y, { width: halfW });
    doc.text(receptor.email, colRight, y, { width: halfW });

    y += 20;

    // —— Título detalle ——
    doc.fillColor(COLORS.goldDark).fontSize(10).font('Helvetica-Bold');
    doc.text('DETALLE DE FACTURACIÓN', margin, y);
    y += 12;
    doc.moveTo(margin, y).lineTo(margin + 120, y).strokeColor(COLORS.gold).lineWidth(2).stroke();
    y += 14;

    // —— Tabla: encabezado ——
    const colDesc = margin;
    const colCant = margin + 240;
    const colPrecio = margin + 290;
    const colSub = margin + 360;
    const tableEnd = pageWidth - margin;

    doc.rect(colDesc, y, tableEnd - colDesc, 20).fill(COLORS.bgSub);
    doc.fillColor(COLORS.textOnDark).fontSize(8).font('Helvetica-Bold');
    doc.text('Descripción', colDesc + 6, y + 6, { width: 228 });
    doc.text('Cant.', colCant, y + 6);
    doc.text('P. unit.', colPrecio, y + 6);
    doc.text('Subtotal', colSub, y + 6, { width: 80, align: 'right' });
    y += 20;

    doc.strokeColor(COLORS.goldLight).lineWidth(0.5);
    doc.moveTo(colDesc, y).lineTo(tableEnd, y).stroke();
    y += 4;

    // —— Filas de ítems ——
    doc.fillColor(COLORS.textBody).font('Helvetica').fontSize(9);
    factura.lineas.forEach((linea, i) => {
      if (i % 2 === 1) {
        doc.rect(colDesc, y - 2, tableEnd - colDesc, 18).fill(COLORS.rowAlt);
      }
      doc.fillColor(COLORS.textBody);
      doc.text(linea.descripcion.slice(0, 42), colDesc + 4, y + 2, { width: 230 });
      doc.text(String(linea.cantidad), colCant, y + 2);
      doc.text(linea.precioUnitario.toFixed(2), colPrecio, y + 2);
      doc.text(linea.subtotal.toFixed(2), colSub, y + 2, { width: 80, align: 'right' });
      y += 18;
    });

    y += 12;
    doc.moveTo(colDesc, y).lineTo(tableEnd, y).strokeColor(COLORS.border).lineWidth(0.8).stroke();
    y += 14;

    // —— Totales ——
    doc.fillColor(COLORS.textMuted).fontSize(9);
    doc.text('Subtotal:', colPrecio, y);
    doc.fillColor(COLORS.textBody);
    doc.text(`${factura.moneda} ${factura.subtotal.toFixed(2)}`, colSub, y, { width: 80, align: 'right' });
    y += 14;
    doc.fillColor(COLORS.textMuted);
    doc.text(`Impuesto (${factura.impuestoPorcentaje}%):`, colPrecio, y);
    doc.fillColor(COLORS.textBody);
    doc.text(`${factura.moneda} ${factura.impuestoValor.toFixed(2)}`, colSub, y, { width: 80, align: 'right' });
    y += 18;

    const totalBoxX = margin;
    const totalBoxW = tableEnd - margin;
    doc.rect(totalBoxX, y - 4, totalBoxW, 26).fill(COLORS.bgSub);
    doc.fillColor(COLORS.goldLight).fontSize(11).font('Helvetica-Bold');
    doc.text('TOTAL', colPrecio, y + 2);
    doc.text(`${factura.moneda} ${factura.total.toFixed(2)}`, totalBoxX + 10, y + 2, { width: totalBoxW - 20, align: 'right' });
    y += 32;

    // —— Pie de página ——
    doc.moveTo(margin, y).lineTo(tableEnd, y).strokeColor(COLORS.gold).lineWidth(0.5).stroke();
    y += 10;
    doc.fillColor(COLORS.textMuted).fontSize(7);
    doc.text('Documento generado electrónicamente · Facturación de alto valor', margin, y, { width: contentWidth, align: 'center' });
    doc.text('Confidencial — uso exclusivo del emisor y receptor', margin, y + 10, { width: contentWidth, align: 'center' });

    doc.end();
  });
}
