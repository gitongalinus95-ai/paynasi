import { Platform } from 'react-native';
import { qrDataUrl } from './exports';

const isWeb = Platform.OS === 'web';

const MPESA_GREEN = '#16A34A';
const MPESA_DARK = '#0E7A34';
const INK = '#0B1B30';

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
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

export interface MpesaQrMeta {
  businessName: string;
  line: string;
  amountLabel?: string;
}

export async function downloadMpesaQrPng(payload: string, meta: MpesaQrMeta) {
  if (!isWeb) return;
  const dataUrl = await qrDataUrl(payload, INK, '#FFFFFF', 1000);
  triggerDownload(`mpesa-qr-${slug(meta.businessName)}.png`, dataUrl);
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export async function downloadMpesaQrPdf(payload: string, meta: MpesaQrMeta, format: 'a4' | 'a5' = 'a4') {
  if (!isWeb) return;
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  const dataUrl = await qrDataUrl(payload, INK, '#FFFFFF', 900);

  doc.setFillColor(...hexToRgb('#FFFFFF'));
  doc.rect(0, 0, w, h, 'F');

  doc.setFillColor(...hexToRgb(MPESA_GREEN));
  doc.roundedRect(10, 10, w - 20, 22, 4, 4, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('SCAN WITH M-PESA', w / 2, 25, { align: 'center' });

  doc.setTextColor(...hexToRgb(INK));
  doc.setFontSize(format === 'a5' ? 16 : 20);
  doc.text(meta.businessName, w / 2, 45, { align: 'center', maxWidth: w - 40 });

  const qrSize = format === 'a5' ? 78 : 110;
  const qrY = 54;
  doc.setDrawColor(...hexToRgb(MPESA_GREEN));
  doc.setLineWidth(1.2);
  doc.roundedRect((w - qrSize) / 2 - 5, qrY - 5, qrSize + 10, qrSize + 10, 4, 4, 'S');
  doc.addImage(dataUrl, 'PNG', (w - qrSize) / 2, qrY, qrSize, qrSize);

  let y = qrY + qrSize + 16;
  doc.setTextColor(...hexToRgb(MPESA_DARK));
  doc.setFontSize(format === 'a5' ? 13 : 16);
  doc.text(meta.line, w / 2, y, { align: 'center', maxWidth: w - 40 });
  if (meta.amountLabel) {
    y += 8;
    doc.setTextColor(...hexToRgb(INK));
    doc.setFontSize(format === 'a5' ? 11 : 13);
    doc.text(meta.amountLabel, w / 2, y, { align: 'center' });
  }

  doc.setTextColor(...hexToRgb('#5B6B62'));
  doc.setFontSize(8.5);
  doc.text('Open the M-PESA app, tap Scan QR, and point at this code.', w / 2, y + 12, { align: 'center', maxWidth: w - 40 });
  doc.text('You confirm with your M-PESA PIN inside the M-PESA app.', w / 2, y + 18, { align: 'center', maxWidth: w - 40 });
  doc.text('TECHLABS FINTECH is not a payment processor and never asks for your PIN.', w / 2, h - 18, {
    align: 'center', maxWidth: w - 40,
  });

  doc.save(`mpesa-qr-${slug(meta.businessName)}-${format}.pdf`);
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

export async function printMpesaQrPoster(
  payload: string,
  meta: MpesaQrMeta,
  size: 'A4' | 'A5' | 'Counter' = 'A4',
) {
  if (!isWeb || typeof window === 'undefined') return;
  const dataUrl = await qrDataUrl(payload, INK, '#FFFFFF', 1000);
  const pageSize = size === 'A5' ? 'A5' : size === 'Counter' ? 'A6' : 'A4';
  const qrPx = size === 'Counter' ? '130px' : size === 'A5' ? '175px' : '245px';
  const html = `<!doctype html><html><head><meta charset="utf-8" /><title>${escapeHtml(meta.businessName)} — M-PESA QR</title>
<style>
  @page { size: ${pageSize}; margin: 0; }
  * { box-sizing: border-box; }
  body { margin:0; font-family:'Helvetica Neue',Arial,sans-serif; background:#fff; color:${INK}; }
  .poster { width:100%; min-height:100vh; padding:10mm; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:4mm; }
  .banner { background:${MPESA_GREEN}; color:#fff; font-weight:900; letter-spacing:2px; padding:6px 18px; border-radius:8px; font-size:${size === 'Counter' ? '12px' : '15px'}; }
  h1 { font-size:${size === 'Counter' ? '20px' : '28px'}; margin:0; letter-spacing:-0.5px; }
  .qr-wrap { border:2px solid ${MPESA_GREEN}; border-radius:14px; padding:12px; background:#fff; }
  .qr-wrap img { width:${qrPx}; height:auto; display:block; }
  .line { color:${MPESA_DARK}; font-size:${size === 'Counter' ? '13px' : '16px'}; font-weight:800; }
  .amt { font-size:${size === 'Counter' ? '12px' : '14px'}; font-weight:700; }
  .how { color:#5B6B62; font-size:${size === 'Counter' ? '9px' : '11px'}; max-width:92%; line-height:1.5; }
  .foot { color:#8A9A90; font-size:8px; border-top:1px solid #E3E9E2; padding-top:3mm; width:100%; line-height:1.5; }
  @media print { body { -webkit-print-color-adjust:exact; print-color-adjust:exact; } }
</style></head><body>
<div class="poster">
  <div class="banner">SCAN WITH M-PESA</div>
  <h1>${escapeHtml(meta.businessName)}</h1>
  <div class="qr-wrap"><img src="${dataUrl}" alt="M-PESA payment QR code" /></div>
  <div class="line">${escapeHtml(meta.line)}</div>
  ${meta.amountLabel ? `<div class="amt">${escapeHtml(meta.amountLabel)}</div>` : ''}
  <div class="how">Open the M-PESA app on your phone, tap <b>Scan QR</b>, and point it at this code. Confirm the amount with your M-PESA PIN inside the M-PESA app.</div>
  <div class="foot">Never share your M-PESA PIN. TECHLABS FINTECH only generates the QR code and does not process payments or hold funds.</div>
</div>
</body></html>`;
  printHtml(html);
}
