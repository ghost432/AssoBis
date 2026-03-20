const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateInvoicePDF = (invoice, user, plan) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 50 });
        const buffers = [];
        const primaryColor = '#1e40af'; // Blue-800
        const lightGray = '#f3f4f6';

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
            const pdfData = Buffer.concat(buffers);
            resolve(pdfData);
        });

        // Logo
        const logoPath = path.join(__dirname, '../../frontend/public/logo-color.png');
        if (fs.existsSync(logoPath)) {
            doc.image(logoPath, 50, 45, { width: 100 });
        }

        // Header Title
        doc.fillColor(primaryColor)
           .fontSize(20)
           .font('Helvetica-Bold')
           .text('FACTURE', 400, 50, { align: 'right' });
        
        doc.fillColor('#4b5563')
           .fontSize(10)
           .font('Helvetica')
           .text(`#${invoice.invoice_number}`, 400, 75, { align: 'right' });

        doc.moveDown(4);

        // Sidebar - Company Details
        const startY = 150;
        doc.fillColor('#111827').font('Helvetica-Bold').fontSize(12).text('Émetteur', 50, startY);
        doc.font('Helvetica').fontSize(10).fillColor('#4b5563');
        doc.text('AssoBis', 50, startY + 20);
        doc.text('Rue d’Havré 9', 50, startY + 35);
        doc.text('7000 Mons – Belgique', 50, startY + 50);
        doc.text('BCE : 0798.656.725', 50, startY + 65);
        doc.text('support@assobis.be', 50, startY + 80);

        // Client Details
        doc.fillColor('#111827').font('Helvetica-Bold').fontSize(12).text('Adressé à', 350, startY);
        doc.font('Helvetica').fontSize(10).fillColor('#4b5563');
        doc.text(`${user.prenom || ''} ${user.nom}`, 350, startY + 20);
        doc.text(user.email, 350, startY + 35);
        if (user.localisation) doc.text(user.localisation, 350, startY + 50);

        doc.moveDown(5);

        // Table Styling
        const tableTop = 300;
        doc.rect(50, tableTop, 500, 25).fill(primaryColor);
        doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(10);
        doc.text('Description', 60, tableTop + 7);
        doc.text('Qté', 350, tableTop + 7);
        doc.text('Prix HT', 400, tableTop + 7, { width: 70, align: 'right' });
        doc.text('Total HT', 480, tableTop + 7, { width: 60, align: 'right' });

        // Items
        const itemTop = tableTop + 35;
        const vatRate = 0.21;
        const totalTTC = parseFloat(invoice.amount);
        const totalHT = totalTTC / (1 + vatRate);
        const vatAmount = totalTTC - totalHT;

        doc.fillColor('#111827').font('Helvetica').fontSize(10);
        doc.text(`Abonnement AssoBis - ${plan.name}`, 60, itemTop);
        doc.text('1', 350, itemTop);
        doc.text(`${totalHT.toFixed(2)} €`, 400, itemTop, { width: 70, align: 'right' });
        doc.text(`${totalHT.toFixed(2)} €`, 480, itemTop, { width: 60, align: 'right' });

        doc.moveTo(50, itemTop + 20).lineTo(550, itemTop + 20).strokeColor('#e5e7eb').stroke();

        // Summary
        const summaryTop = itemTop + 40;
        doc.fontSize(10).fillColor('#4b5563');
        doc.text('Sous-total HT', 350, summaryTop);
        doc.text(`${totalHT.toFixed(2)} €`, 480, summaryTop, { width: 60, align: 'right' });

        doc.text('TVA (21%)', 350, summaryTop + 20);
        doc.text(`${vatAmount.toFixed(2)} €`, 480, summaryTop + 20, { width: 60, align: 'right' });

        doc.rect(340, summaryTop + 40, 210, 30).fill(lightGray);
        doc.fillColor(primaryColor).font('Helvetica-Bold').fontSize(12);
        doc.text('TOTAL TTC', 350, summaryTop + 50);
        doc.text(`${totalTTC.toFixed(2)} €`, 450, summaryTop + 50, { width: 90, align: 'right' });

        // Footer
        doc.fontSize(8).fillColor('#9ca3af').font('Helvetica');
        const footerText = 'Ceci est une facture générée automatiquement.';
        doc.text(footerText, 50, 750, { align: 'center', width: 500 });

        doc.end();
    });
};

module.exports = { generateInvoicePDF };
