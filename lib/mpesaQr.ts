import type { Destination, PaymentMethod } from './types';

// Real M-PESA app-scannable QR payloads (the same formats used by PesaQR).
// When a customer scans one of these with the M-PESA app's built-in scanner,
// the app opens the correct payment flow with the destination (and amount, if
// provided) already filled in.
//
//   Till (Buy Goods):  BG|<tillNumber>|<amount>
//   PayBill:           PB|<paybillNumber>|<amount>|<accountNumber>
//   Send Money/Pochi:  SM|<phoneNumber>|<amount>
//
// TECHLABS FINTECH only generates these codes. It never processes the payment,
// never holds funds, and never sees the customer's M-PESA PIN.

export type MpesaQrType = 'till' | 'paybill' | 'phone';

export interface MpesaQrInput {
  type: MpesaQrType;
  tillNumber?: string;
  paybillNumber?: string;
  accountNumber?: string;
  phoneNumber?: string;
  amount?: string;
}

/** Keep digits and a single decimal point; drop everything else. */
export function sanitizeAmount(input: string): string {
  const cleaned = (input ?? '').replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length <= 1) return cleaned;
  return `${parts[0]}.${parts.slice(1).join('').slice(0, 2)}`;
}

/** Strip spaces/dashes so the payload stays machine-readable. */
export function normalizeDigits(input: string): string {
  return (input ?? '').replace(/[^0-9]/g, '');
}

function amountOrZero(amount?: string): string {
  const a = sanitizeAmount(amount ?? '');
  if (!a || a === '.' || Number(a) <= 0) return '0';
  return a;
}

export function buildMpesaPayload(input: MpesaQrInput): string | null {
  const amount = amountOrZero(input.amount);
  switch (input.type) {
    case 'till': {
      const till = normalizeDigits(input.tillNumber ?? '');
      return till ? `BG|${till}|${amount}` : null;
    }
    case 'paybill': {
      const pb = normalizeDigits(input.paybillNumber ?? '');
      const acc = (input.accountNumber ?? '').trim().replace(/[|]/g, '');
      return pb && acc ? `PB|${pb}|${amount}|${acc}` : null;
    }
    case 'phone': {
      const phone = normalizeDigits(input.phoneNumber ?? '');
      return phone ? `SM|${phone}|${amount}` : null;
    }
    default:
      return null;
  }
}

export function destinationToMpesaInput(dest: Destination, amount?: string): MpesaQrInput {
  if (dest.type === 'paybill') {
    return { type: 'paybill', paybillNumber: dest.number, accountNumber: dest.accountRef ?? '', amount };
  }
  if (dest.type === 'pochi') {
    return { type: 'phone', phoneNumber: dest.number, amount };
  }
  return { type: 'till', tillNumber: dest.number, amount };
}

/** Build the real M-PESA QR payload straight from a saved destination. */
export function mpesaPayloadForDestination(dest: Destination, amount?: string): string | null {
  return buildMpesaPayload(destinationToMpesaInput(dest, amount));
}

export function mpesaTypeForMethod(method: PaymentMethod): MpesaQrType {
  if (method === 'paybill') return 'paybill';
  if (method === 'pochi') return 'phone';
  return 'till';
}

export function mpesaPayloadLabel(payload: string): string {
  const [code] = payload.split('|');
  if (code === 'BG') return 'Buy Goods · Till';
  if (code === 'PB') return 'Pay Bill';
  if (code === 'SM') return 'Send Money · Pochi';
  return 'M-PESA payment';
}
