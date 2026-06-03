import PDFDocument from 'pdfkit';
import { Readable } from 'stream';

export const PDFService = {
  /**
   * Generates a professional PDF invoice using PDFKit.
   * Handles layout, branding colors, and itemized billing tables.
   */
  async generateInvoice(invoice: any): Promise<Readable> {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });

    // Helper for currency formatting
    const fmt = (v: number) => `INR ${(v / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

    // Branding & Header
    doc
      .fillColor('#2B5F8E')
      .fontSize(24)
      .font('Helvetica-Bold')
      .text('NetaWin', 50, 50)
      .fontSize(10)
      .fillColor('#666666')
      .font('Helvetica')
      .text('Campaign Management Platform', 50, 80)
      .moveDown();

    // Invoice Label
    doc
      .fillColor('#2B5F8E')
      .fontSize(20)
      .text('INVOICE', 50, 140, { align: 'right' });

    doc.strokeColor('#EEEEEE').lineWidth(1).moveTo(50, 170).lineTo(550, 170).stroke();

    // Bill To Section
    doc
      .fillColor('#444444')
      .fontSize(10)
      .font('Helvetica-Bold')
      .text('Bill To:', 50, 190)
      .font('Helvetica')
      .text(invoice.candidate.name, 50, 205)
      .text(`${invoice.candidate.constituency}, ${invoice.candidate.state}`, 50, 220);

    // Invoice Meta Details
    doc
      .font('Helvetica-Bold')
      .text('Invoice Details:', 350, 190)
      .font('Helvetica')
      .text(`Invoice #: ${invoice.number}`, 350, 205)
      .text(`Date: ${invoice.createdAt.toLocaleDateString()}`, 350, 220)
      .text(`Status: ${invoice.status}`, 350, 235);

    // Table Headers
    const tableTop = 280;
    doc.font('Helvetica-Bold');
    doc.text('Description', 50, tableTop);
    doc.text('Amount', 450, tableTop, { align: 'right' });
    doc.strokeColor('#EEEEEE').lineWidth(1).moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

    // Table Rows (Line Items)
    doc.font('Helvetica');
    let y = tableTop + 30;
    const items = (invoice.lineItems as any[]) || [];
    items.forEach((item: any) => {
      doc.text(item.description, 50, y);
      doc.text(fmt(item.amount), 450, y, { align: 'right' });
      y += 20;
    });

    doc.strokeColor('#EEEEEE').lineWidth(1).moveTo(50, y + 10).lineTo(550, y + 10).stroke();

    // Totals Section
    doc.font('Helvetica-Bold').fontSize(12);
    doc.text('Total Paid', 300, y + 30);
    doc.text(fmt(invoice.amountPaid), 450, y + 30, { align: 'right' });

    // Footer
    doc.fontSize(8).fillColor('#999999').text('This is a computer generated document. No signature required.', 50, 750, { align: 'center', width: 500 });

    doc.end();
    return doc;
  },
};