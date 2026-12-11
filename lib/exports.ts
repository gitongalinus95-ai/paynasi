import { Platform } from 'react-native';
import type { Destination, QrCode, Transaction, Vendor } from './types';
import { METHOD_LABELS } from './types';
import { formatDate, formatDateTime } from './format';
import { payUrl, qrDisplayValue } from './qr';

const isWeb = Platform.OS === 'web';

export async function qrDataUrl(
  value: string,
  dark = '#040B16',
  light = '#FFFFFF',
  width = 640,
): Promise<string> {
  const mod = await import('qrcode');
  const QRCode = (mod as any).default ?? mod;
  return QRCode.toDataURL(value, {
    width,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark, light },
  });
}

function triggerDownload(filename: string, href: string) {
  if (!isWeb || typeof document === 'undefined') return;
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export async function downloadQrPng(qr: QrCode, vendor: Vendor, destination?: Destination | null) {
  if (!isWeb) return;
  const dataUrl = await qrDataUrl(qrDisplayValue(qr), qr.branding.fg, qr.branding.bg, 1000);
  triggerDownload(`techlabs-${slug(vendor.businessName)}-${qr.merchantRef}.png`, dataUrl);
}

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function destinationLine(qr: QrCode, destination?: Destination | null): string {
  if (!destination) {
    const parsed = safeParse(qr.payload);
    const d = parsed?.destination;
    if (d?.type === 'paybill') return `PayBill ${d.number} · Account ${d.accountRef ?? '—'}`;
    return d ? `${METHOD_LABELS[d.type as keyof typeof METHOD_LABELS]} ${d.number}` : 'All payment methods';
  }
  if (destination.type === 'paybill') return `PayBill ${destination.number} · Account ${destination.accountRef ?? '—'}`;
  return `${METHOD_LABELS[destination.type]} ${destination.number}`;
}

function safeParse(payload: string): any {
  try { return JSON.parse(payload); } catch { return null; }
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export async function downloadQrPdf(
  qr: QrCode,
  vendor: Vendor,
  destination?: Destination | null,
  format: 'a4' | 'a5' = 'a4',
) {
  if (!isWeb) return;
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  const dataUrl = await qrDataUrl(qrDisplayValue(qr), qr.branding.fg, qr.branding.bg, 900);

  doc.setFillColor(...hexToRgb('#040B16'));
  doc.rect(0, 0, w, h, 'F');
  doc.setFillColor(...hexToRgb('#0B1B30'));
  doc.roundedRect(10, 10, w - 20, h - 20, 6, 6, 'F');
  doc.setDrawColor(...hexToRgb('#1D3A58'));
  doc.roundedRect(10, 10, w - 20, h - 20, 6, 6, 'S');

  doc.setTextColor(...hexToRgb('#3DFFA2'));
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('TECHLABS FINTECH', w / 2, 25, { align: 'center' });
  doc.setTextColor(...hexToRgb('#8FA9C0'));
  doc.setFontSize(8);
  doc.text('SCAN. PAY. TRACK.', w / 2, 31, { align: 'center' });

  doc.setTextColor(...hexToRgb('#FFFFFF'));
  doc.setFontSize(format === 'a5' ? 17 : 22);
  doc.text(vendor.logo || '', w / 2, 46, { align: 'center' });
  doc.text(vendor.businessName, w / 2, 56, { align: 'center', maxWidth: w - 40 });

  const qrSize = format === 'a5' ? 70 : 105;
  const qrY = format === 'a5' ? 66 : 68;
  doc.setFillColor(255, 255, 255);
  doc.roundedRect((w - qrSize) / 2 - 4, qrY - 4, qrSize + 8, qrSize + 8, 4, 4, 'F');
  doc.addImage(dataUrl, 'PNG', (w - qrSize) / 2, qrY, qrSize, qrSize);

  const lineY = qrY + qrSize + 14;
  doc.setTextColor(...hexToRgb('#3DFFA2'));
  doc.setFontSize(format === 'a5' ? 13 : 16);
  doc.text(qr.branding.caption || 'Scan to pay', w / 2, lineY, { align: 'center' });
  doc.setTextColor(...hexToRgb('#EAF2FA'));
  doc.setFontSize(format === 'a5' ? 10 : 12);
  doc.text(destinationLine(qr, destination), w / 2, lineY + 8, { align: 'center', maxWidth: w - 40 });

  doc.setTextColor(...hexToRgb('#8FA9C0'));
  doc.setFontSize(8);
  doc.text(`Merchant ref: ${qr.merchantRef}`, w / 2, lineY + 15, { align: 'center' });
  doc.text('Pay using your own M-Pesa app. We never ask for your PIN.', w / 2, h - 30, { align: 'center', maxWidth: w - 40 });
  doc.text(payUrl(qr.merchantRef).replace(/^https?:\/\//, ''), w / 2, h - 24, { align: 'center' });
  doc.text('TECHLABS FINTECH is not a payment processor or money-holding intermediary.', w / 2, h - 18, {
    align: 'center', maxWidth: w - 40,
  });

  if (qr.mode === 'demo') {
    doc.setTextColor(...hexToRgb('#FFC857'));
    doc.setFontSize(30);
    doc.text('DEMO', w / 2, h / 2 + 5, { align: 'center' });
  }

  doc.save(`techlabs-${slug(vendor.businessName)}-${qr.merchantRef}-${format}.pdf`);
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function printHtml(html: string) {
  if (!isWeb || typeof document === 'undefined') return;
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow?.document;
  if (!doc) {
    iframe.remove();
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();
  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      // ignore print errors
    }
    setTimeout(() => iframe.remove(), 2000);
  }, 500);
}

export async function printQrPoster(
  qr: QrCode,
  vendor: Vendor,
  destination?: Destination | null,
  size: 'A4' | 'A5' | 'Counter' = 'A4',
) {
  if (!isWeb || typeof window === 'undefined') return;
  const dataUrl = await qrDataUrl(qrDisplayValue(qr), qr.branding.fg, qr.branding.bg, 1000);
  const pageSize = size === 'A5' ? 'A5' : size === 'Counter' ? 'A6' : 'A4';
  const demo = qr.mode === 'demo';
  const html = `<!doctype html><html><head><meta charset="utf-8" /><title>${escapeHtml(vendor.businessName)} — QR Poster</title>
<style>
  @page { size: ${pageSize}; margin: 0; }
  * { box-sizing: border-box; }
  body { margin:0; font-family: 'Helvetica Neue', Arial, sans-serif; background:#fff; color:#071324; }
  .poster { width:100%; min-height:100vh; padding: 8mm; display:flex; flex-direction:column; background:linear-gradient(160deg,#040B16 0%,#0B1B30 55%,#102541 100%); color:#EAF2FA; position:relative; overflow:hidden; }
  .poster:before { content:''; position:absolute; width:320px; height:320px; border-radius:50%; background:radial-gradient(circle, rgba(61,255,162,0.18), transparent 70%); top:-120px; right:-90px; }
  .top { display:flex; justify-content:space-between; align-items:flex-start; position:relative; z-index:2; }
  .brand { font-weight:900; letter-spacing:0.5px; font-size:13px; }
  .brand span { color:#3DFFA2; }
  .tag { color:#8FA9C0; font-size:8px; letter-spacing:3px; margin-top:3px; font-weight:700; }
  .demo { background:#FFC857; color:#231A03; font-weight:900; padding:5px 12px; border-radius:99px; font-size:10px; letter-spacing:2px; }
  .body { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; position:relative; z-index:2; padding: 4mm 0; }
  .logo { font-size: 42px; line-height:1; margin-bottom: 4mm; }
  h1 { font-size: ${size === 'Counter' ? '22px' : '30px'}; margin:0 0 2mm; letter-spacing:-0.5px; }
  .caption { color:#3DFFA2; font-size: ${size === 'Counter' ? '13px' : '17px'}; font-weight:800; margin-bottom: 5mm; }
  .qr-wrap { background:#fff; padding:10px; border-radius:14px; box-shadow: 0 0 0 6px rgba(61,255,162,0.12); }
  .qr-wrap img { width: ${size === 'Counter' ? '125px' : size === 'A5' ? '170px' : '240px'}; height:auto; display:block; }
  .pay { margin-top:6mm; font-size:${size === 'Counter' ? '13px' : '16px'}; font-weight:800; }
  .ref { color:#8FA9C0; font-size:10px; margin-top:2mm; letter-spacing:1px; }
  .how { margin-top:5mm; font-size:${size === 'Counter' ? '9px' : '11px'}; color:#B7CADC; max-width:90%; line-height:1.5; }
  .foot { border-top:1px solid rgba(29,58,88,0.9); padding-top:3mm; font-size:8px; color:#5E7891; text-align:center; position:relative; z-index:2; line-height:1.5; }
  .foot b { color:#8FA9C0; }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style></head><body>
<div class="poster">
  <div class="top">
    <div><div class="brand">TECHLABS <span>FINTECH</span></div><div class="tag">SCAN. PAY. TRACK.</div></div>
    ${demo ? '<div class="demo">DEMO</div>' : ''}
  </div>
  <div class="body">
    <div class="logo">${escapeHtml(vendor.logo || '🏪')}</div>
    <h1>${escapeHtml(vendor.businessName)}</h1>
    <div class="caption">${escapeHtml(qr.branding.caption || 'Scan to pay with M-Pesa')}</div>
    <div class="qr-wrap"><img src="${dataUrl}" alt="Merchant payment QR code" /></div>
    <div class="pay">${escapeHtml(destinationLine(qr, destination))}</div>
    <div class="ref">Merchant Ref · ${escapeHtml(qr.merchantRef)}</div>
    <div class="how">Open your M-Pesa app or SIM toolkit, choose the method above, enter the amount and confirm with your M-Pesa PIN on your own phone.</div>
  </div>
  <div class="foot">
    <b>Never share your M-Pesa PIN.</b> TECHLABS FINTECH only displays merchant payment details.
    It does not process payments, hold funds or verify transactions with Safaricom.
    Pay directly to the merchant's M-Pesa number. ${demo ? 'Sample data — no money moves.' : ''}
  </div>
</div>
</body></html>`;
  printHtml(html);
}

export function exportTransactionsExcel(
  transactions: Transaction[],
  vendor: Vendor,
  modeLabel: string,
) {
  if (!isWeb || typeof document === 'undefined') return;
  const rows = transactions.map((t) => `
    <tr>
      <td>${escapeHtml(t.code)}</td>
      <td>${escapeHtml(formatDate(t.date))}</td>
      <td>${t.amount}</td>
      <td>${escapeHtml(METHOD_LABELS[t.method])}</td>
      <td>${escapeHtml(t.customerRef)}</td>
      <td>${escapeHtml(t.description)}</td>
      <td>${escapeHtml(t.status)}</td>
      <td>${escapeHtml(t.source)}</td>
    </tr>`).join('');
  const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8" />
  <style>table{border-collapse:collapse;font-family:Arial}th,td{border:1px solid #c8d3dd;padding:6px 10px;font-size:12px}th{background:#040B16;color:#3DFFA2}</style></head>
  <body>
    <h2>${escapeHtml(vendor.businessName)} — Payment Records (${escapeHtml(modeLabel)})</h2>
    <p>Exported ${escapeHtml(formatDateTime(new Date().toISOString()))} · TECHLABS FINTECH · Merchant verification only, not Safaricom verification.</p>
    <table><thead><tr><th>Transaction code</th><th>Date</th><th>Amount (KES)</th><th>Method</th><th>Customer reference</th><th>Description</th><th>Status</th><th>Source</th></tr></thead>
    <tbody>${rows}</tbody></table>
  </body></html>`;
  const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  triggerDownload(`techlabs-${slug(vendor.businessName)}-${modeLabel.toLowerCase()}-records.xls`, url);
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export function exportTransactionsCsv(transactions: Transaction[], vendor: Vendor) {
  if (!isWeb || typeof document === 'undefined') return;
  const header = ['Transaction code', 'Date', 'Amount (KES)', 'Method', 'Customer reference', 'Description', 'Status', 'Source'];
  const lines = transactions.map((t) => [
    t.code, formatDate(t.date), t.amount, METHOD_LABELS[t.method], t.customerRef,
    (t.description || '').replace(/"/g, '""'), t.status, t.source,
  ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','));
  const csv = ['\uFEFF' + header.join(','), ...lines].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  triggerDownload(`techlabs-${slug(vendor.businessName)}-records.csv`, url);
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export async function exportTransactionsPdf(
  transactions: Transaction[],
  vendor: Vendor,
  modeLabel: string,
) {
  if (!isWeb) return;
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();
  let y = 20;

  doc.setFillColor(...hexToRgb('#040B16'));
  doc.rect(0, 0, w, 34, 'F');
  doc.setTextColor(...hexToRgb('#3DFFA2'));
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('TECHLABS FINTECH', 14, 15);
  doc.setTextColor(...hexToRgb('#8FA9C0'));
  doc.setFontSize(8);
  doc.text('SCAN. PAY. TRACK.', 14, 21);
  doc.setTextColor(...hexToRgb('#FFFFFF'));
  doc.setFontSize(11);
  doc.text('Payment Records Report', w - 14, 15, { align: 'right' });
  doc.setFontSize(8);
  doc.setTextColor(...hexToRgb('#8FA9C0'));
  doc.text(`${modeLabel} mode · ${formatDate(new Date().toISOString())}`, w - 14, 21, { align: 'right' });

  y = 44;
  doc.setTextColor(...hexToRgb('#040B16'));
  doc.setFontSize(13);
  doc.text(vendor.businessName, 14, y);
  y += 6;
  doc.setFontSize(9);
  doc.setTextColor(90, 105, 120);
  doc.text(`${vendor.location}, ${vendor.county} · ${vendor.email}`, 14, y);
  y += 10;

  const total = transactions.reduce((s, t) => s + t.amount, 0);
  doc.setDrawColor(220, 228, 235);
  doc.setFillColor(245, 248, 250);
  doc.roundedRect(14, y, w - 28, 14, 2, 2, 'FD');
  doc.setTextColor(40, 60, 80);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(`Transactions: ${transactions.length}`, 18, y + 9);
  doc.text(`Total recorded: KES ${total.toLocaleString('en-KE')}`, w / 2, y + 9);
  doc.text('Merchant verification only', w - 18, y + 9, { align: 'right' });
  y += 22;

  const cols = [
    { label: 'Code', x: 14, w: 34 },
    { label: 'Date', x: 48, w: 24 },
    { label: 'Amount', x: 72, w: 26 },
    { label: 'Method', x: 98, w: 24 },
    { label: 'Customer ref', x: 122, w: 34 },
    { label: 'Status', x: 156, w: 26 },
  ];

  doc.setFillColor(...hexToRgb('#040B16'));
  doc.rect(14, y, w - 28, 8, 'F');
  doc.setTextColor(...hexToRgb('#3DFFA2'));
  doc.setFontSize(8);
  cols.forEach((c) => doc.text(c.label, c.x + 2, y + 5.3));
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(35, 50, 65);
  transactions.forEach((t, i) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y, w - 28, 8, 'F');
    }
    doc.setFontSize(7.5);
    doc.text(t.code, 16, y + 5.3);
    doc.text(formatDate(t.date), 50, y + 5.3);
    doc.text(t.amount.toLocaleString('en-KE'), 74, y + 5.3);
    doc.text(t.method === 'paybill' ? 'PayBill' : t.method === 'till' ? 'Till' : 'Pochi', 100, y + 5.3);
    doc.text((t.customerRef || '—').slice(0, 20), 124, y + 5.3);
    doc.text(t.status, 158, y + 5.3);
    doc.setDrawColor(232, 238, 243);
    doc.line(14, y + 8, w - 14, y + 8);
    y += 8;
  });

  y += 10;
  doc.setFontSize(7.5);
  doc.setTextColor(120, 132, 145);
  doc.text(
    'TECHLABS FINTECH is not a payment processor, wallet, bank or money-holding intermediary. Records are entered by the merchant.',
    14, y, { maxWidth: w - 28 },
  );
  doc.text('Status "Verified by merchant" means the merchant checked official M-Pesa records. It is not independent Safaricom verification.', 14, y + 6, { maxWidth: w - 28 });
  doc.save(`techlabs-${slug(vendor.businessName)}-${modeLabel.toLowerCase()}-records.pdf`);
}

export function printDemoReceipt(info: {
  vendor: Vendor;
  amount: number;
  code: string;
  method: string;
  number: string;
  status: string;
  date: string;
}) {
  if (!isWeb || typeof window === 'undefined') return;
  const html = `<!doctype html><html><head><meta charset="utf-8" /><title>DEMO Receipt — ${escapeHtml(info.vendor.businessName)}</title>
<style>
  body{font-family:Arial,Helvetica,sans-serif;background:#eef2f5;margin:0;padding:30px;color:#0B1B30;}
  .receipt{max-width:420px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #d8e0e7;position:relative;}
  .head{background:#040B16;color:#fff;padding:22px 24px;}
  .brand{font-size:12px;font-weight:900;letter-spacing:.5px}.brand span{color:#3DFFA2}
  .tag{color:#8FA9C0;font-size:8px;letter-spacing:3px;margin-top:3px;font-weight:700}
  .watermark{position:absolute;top:52%;left:50%;transform:translate(-50%,-50%) rotate(-24deg);color:rgba(255,200,87,0.42);font-size:74px;font-weight:900;letter-spacing:6px;pointer-events:none;}
  .body{padding:24px;position:relative;}
  .merchant{font-size:18px;font-weight:800;margin-bottom:2px}.meta{color:#6b7c8c;font-size:11px;margin-bottom:18px}
  .amount{font-size:32px;font-weight:900;letter-spacing:-1px;margin:6px 0 2px}
  .status{display:inline-block;background:#e9fdf2;color:#128a52;border:1px solid #b8efd2;padding:4px 10px;border-radius:99px;font-size:10px;font-weight:800;margin-bottom:16px;text-transform:uppercase;letter-spacing:.5px}
  .row{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px dashed #e3e9ee;font-size:12px}
  .row span:first-child{color:#6b7c8c}.row span:last-child{font-weight:700;text-align:right}
  .note{background:#fff8e7;border:1px solid #ffe7a8;border-radius:8px;padding:10px;font-size:10px;color:#7a5a00;margin-top:16px;line-height:1.5}
  .foot{padding:14px 24px 22px;color:#8a99a7;font-size:9px;line-height:1.6;text-align:center}
</style></head><body>
<div class="receipt">
  <div class="head"><div class="brand">TECHLABS <span>FINTECH</span></div><div class="tag">SCAN. PAY. TRACK.</div></div>
  <div class="body">
    <div class="watermark">DEMO</div>
    <div class="merchant">${escapeHtml(info.vendor.businessName)}</div>
    <div class="meta">${escapeHtml(info.vendor.category)} · ${escapeHtml(info.vendor.county)}</div>
    <div class="amount">KES ${info.amount.toLocaleString('en-KE')}</div>
    <div class="status">${escapeHtml(info.status)}</div>
    <div class="row"><span>Transaction code</span><span>${escapeHtml(info.code)}</span></div>
    <div class="row"><span>Payment method</span><span>${escapeHtml(info.method)}</span></div>
    <div class="row"><span>Destination</span><span>${escapeHtml(info.number)}</span></div>
    <div class="row"><span>Date</span><span>${escapeHtml(info.date)}</span></div>
    <div class="note"><b>DEMO RECEIPT — no real money moved.</b> This receipt was generated by the TECHLABS FINTECH demo environment. It is not proof of payment and cannot be used as a real M-Pesa confirmation.</div>
  </div>
  <div class="foot">TECHLABS FINTECH is not a payment processor, wallet or money-holding intermediary. Printed from the demo environment.</div>
</div>
</body></html>`;
  printHtml(html);
}
