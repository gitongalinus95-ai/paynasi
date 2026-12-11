import { Platform } from 'react-native';
import type { Destination, PaymentMethod, QrCode, Vendor } from './types';
import { METHOD_SHORT } from './types';

export function makeMerchantRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return `TLF-${out}`;
}

export function getBaseUrl(): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return window.location.origin;
  }
  return '';
}

export function payPath(merchantRef: string): string {
  return `/pay/${merchantRef}`;
}

export function payUrl(merchantRef: string): string {
  return `${getBaseUrl()}${payPath(merchantRef)}`;
}

export interface QrPayloadInput {
  vendor: Vendor;
  destination?: Destination | null;
  type: PaymentMethod | 'general';
  merchantRef: string;
  baseUrl?: string;
}

export function buildQrPayload({ vendor, destination, type, merchantRef, baseUrl }: QrPayloadInput): string {
  const url = `${baseUrl ?? getBaseUrl()}${payPath(merchantRef)}`;
  return JSON.stringify({
    app: 'TECHLABS_FINTECH',
    version: 1,
    merchant: vendor.businessName,
    vendorId: vendor.id,
    merchantRef,
    method: type,
    destination: destination
      ? {
          type: destination.type,
          number: destination.number,
          accountRef: destination.accountRef ?? null,
          businessName: destination.businessName,
        }
      : null,
    url,
    note: 'Scan to view merchant M-Pesa payment details. TECHLABS FINTECH does not process payments.',
  });
}

export function destinationNumberLabel(d: Destination | null | undefined): string {
  if (!d) return 'All payment methods';
  if (d.type === 'paybill') return `PayBill ${d.number} · Acc ${d.accountRef || '—'}`;
  return `${METHOD_SHORT[d.type]} · ${d.number}`;
}

export function instructionsFor(type: PaymentMethod | 'general', destination?: Destination | null): string[] {
  const number = destination?.number ?? 'merchant number';
  if (type === 'paybill' || destination?.type === 'paybill') {
    return [
      'Open M-Pesa on your phone and select Lipa na M-Pesa.',
      'Choose Pay Bill.',
      `Enter Business Number ${number}.`,
      `Enter Account Number ${destination?.accountRef || 'as shown by the merchant'}.`,
      'Enter the amount, confirm with your M-Pesa PIN on your own phone.',
      'Keep the M-Pesa confirmation SMS — give the transaction code to the merchant.',
    ];
  }
  if (type === 'pochi' || destination?.type === 'pochi') {
    return [
      'Open M-Pesa on your phone and select Send Money.',
      `Send the amount to ${number} (Pochi la Biashara).`,
      "Confirm the recipient's name before sending.",
      'Enter the amount, confirm with your M-Pesa PIN on your own phone.',
      'Keep the M-Pesa confirmation SMS — give the transaction code to the merchant.',
    ];
  }
  return [
    'Open M-Pesa on your phone and select Lipa na M-Pesa.',
    'Choose Buy Goods and Services.',
    `Enter Till Number ${number}.`,
    'Enter the amount and confirm with your M-Pesa PIN on your own phone.',
    'Keep the M-Pesa confirmation SMS — give the transaction code to the merchant.',
  ];
}

export function ussdFor(type: PaymentMethod | 'general', destination?: Destination | null): string {
  if (type === 'paybill' || destination?.type === 'paybill') return `*334#`;
  return `*334#`;
}

export function seedPayload(vendor: Vendor, type: PaymentMethod, number: string, accountRef: string | null, merchantRef: string): string {
  return JSON.stringify({
    app: 'TECHLABS_FINTECH',
    version: 1,
    merchant: vendor.businessName,
    vendorId: vendor.id,
    merchantRef,
    method: type,
    destination: { type, number, accountRef, businessName: vendor.businessName },
    url: `/pay/${merchantRef}`,
    note: 'Scan to view merchant M-Pesa payment details. TECHLABS FINTECH does not process payments.',
  });
}

export function qrCaption(qr: QrCode): string {
  return qr.branding.caption || 'Scan to pay';
}

function parsePayload(payload: string): any {
  try { return JSON.parse(payload); } catch { return null; }
}

export function qrDisplayValue(qr: QrCode): string {
  const parsed = parsePayload(qr.payload);
  const dest = parsed?.destination;
  const params: string[] = [`m=${encodeURIComponent(qr.type)}`];
  if (dest?.number) params.push(`n=${encodeURIComponent(String(dest.number))}`);
  if (dest?.accountRef) params.push(`a=${encodeURIComponent(String(dest.accountRef))}`);
  if (parsed?.merchant) params.push(`b=${encodeURIComponent(String(parsed.merchant))}`);
  return `${payUrl(qr.merchantRef)}?${params.join('&')}`;
}

export function previewQrValue(input: {
  businessName: string;
  type: string;
  number?: string;
  accountRef?: string;
}): string {
  const params: string[] = [`m=${encodeURIComponent(input.type)}`];
  if (input.number) params.push(`n=${encodeURIComponent(input.number)}`);
  if (input.accountRef) params.push(`a=${encodeURIComponent(input.accountRef)}`);
  params.push(`b=${encodeURIComponent(input.businessName)}`);
  return `${payUrl('TLF-PREVIEW')}?${params.join('&')}`;
}
