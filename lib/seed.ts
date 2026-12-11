import type { AppData, Destination, QrCode, SupportTicket, Transaction, Vendor } from './types';
import { daysAgo } from './format';
import { seedPayload } from './qr';

const now = new Date().toISOString();

export const DEMO_CREDENTIALS = { email: 'demo@techlabs.co.ke', password: 'SI_SECRET_PASSWORD_7M2D5Q8K' };
export const ADMIN_CREDENTIALS = { email: 'admin@techlabs.co.ke', password: 'SI_SECRET_PASSWORD_ADM1N2C3' };
export const SAMPLE_REAL_CREDENTIALS = { email: 'accounts@savannahautospares.co.ke', password: 'SI_SECRET_PASSWORD_RL4V7X9W' };


const demoVendor: Vendor = {
  id: 'v_demo',
  mode: 'demo',
  fullName: 'Njeri Kamau',
  businessName: "Mama Njeri's Kitchen",
  phone: '0712 345 678',
  email: 'demo@techlabs.co.ke',
  password: DEMO_CREDENTIALS.password,
  location: 'Ngara Market, Stall 24',
  county: 'Nairobi',
  category: 'Food & Beverage',
  logo: '🍲',
  plan: 'Growth',
  status: 'active',
  createdAt: daysAgo(96),
};

const realVendor: Vendor = {
  id: 'v_savannah',
  mode: 'real',
  fullName: 'Peter Mwangi',
  businessName: 'Savannah Auto Spares',
  phone: '0722 998 114',
  email: 'accounts@savannahautospares.co.ke',
  password: SAMPLE_REAL_CREDENTIALS.password,
  location: 'Kirinyaga Road, Shop 18',
  county: 'Nairobi',
  category: 'Automotive',
  logo: '🔧',
  plan: 'Business',
  status: 'active',
  createdAt: daysAgo(210),
};

const realVendor2: Vendor = {
  id: 'v_ace_laundry',
  mode: 'real',
  fullName: 'Faith Wanjiru',
  businessName: 'Ace Laundry Hub',
  phone: '0733 221 540',
  email: 'hello@acelaundry.co.ke',
  password: 'acelaundry2026',
  location: 'Kilimani, Wood Avenue',
  county: 'Nairobi',
  category: 'Professional Services',
  logo: '🧺',
  plan: 'Growth',
  status: 'active',
  createdAt: daysAgo(52),
};

const demoDestinations: Destination[] = [
  {
    id: 'd_demo_till',
    vendorId: 'v_demo',
    mode: 'demo',
    type: 'till',
    businessName: "Mama Njeri's Kitchen",
    number: '5522114',
    description: 'Hot meals and catering — sample Till number',
    createdAt: daysAgo(94),
  },
  {
    id: 'd_demo_paybill',
    vendorId: 'v_demo',
    mode: 'demo',
    type: 'paybill',
    businessName: "Mama Njeri's Kitchen",
    number: '400200',
    accountRef: 'NJERI-001',
    description: 'Catering deposits — sample PayBill',
    createdAt: daysAgo(90),
  },
  {
    id: 'd_demo_pochi',
    vendorId: 'v_demo',
    mode: 'demo',
    type: 'pochi',
    businessName: "Mama Njeri's Kitchen",
    number: '0712 345 678',
    description: 'Delivery orders via Pochi — sample number',
    createdAt: daysAgo(80),
  },
];

const realDestinations: Destination[] = [
  {
    id: 'd_sav_till',
    vendorId: 'v_savannah',
    mode: 'real',
    type: 'till',
    businessName: 'Savannah Auto Spares',
    number: '8845120',
    description: 'Counter sales — genuine Till number',
    createdAt: daysAgo(208),
  },
  {
    id: 'd_sav_paybill',
    vendorId: 'v_savannah',
    mode: 'real',
    type: 'paybill',
    businessName: 'Savannah Auto Spares',
    number: '522800',
    accountRef: 'SAV-INV',
    description: 'Workshop invoices — genuine PayBill',
    createdAt: daysAgo(150),
  },
  {
    id: 'd_ace_till',
    vendorId: 'v_ace_laundry',
    mode: 'real',
    type: 'till',
    businessName: 'Ace Laundry Hub',
    number: '7731204',
    description: 'Walk-in laundry payments',
    createdAt: daysAgo(50),
  },
];

const demoQrs: QrCode[] = [
  {
    id: 'q_demo_till',
    vendorId: 'v_demo',
    mode: 'demo',
    destinationId: 'd_demo_till',
    type: 'till',
    label: 'Counter Till QR',
    merchantRef: 'TLF-DEMO01',
    payload: seedPayload(demoVendor, 'till', '5522114', null, 'TLF-DEMO01'),
    branding: { fg: '#040B16', bg: '#FFFFFF', showLogo: true, caption: 'Scan to pay Mama Njeri' },
    status: 'active',
    createdAt: daysAgo(90),
  },
  {
    id: 'q_demo_paybill',
    vendorId: 'v_demo',
    mode: 'demo',
    destinationId: 'd_demo_paybill',
    type: 'paybill',
    label: 'Catering PayBill QR',
    merchantRef: 'TLF-DEMO02',
    payload: seedPayload(demoVendor, 'paybill', '400200', 'NJERI-001', 'TLF-DEMO02'),
    branding: { fg: '#040B16', bg: '#FFFFFF', showLogo: true, caption: 'Scan to pay deposit' },
    status: 'active',
    createdAt: daysAgo(75),
  },
  {
    id: 'q_demo_general',
    vendorId: 'v_demo',
    mode: 'demo',
    destinationId: null,
    type: 'general',
    label: 'General Business QR',
    merchantRef: 'TLF-DEMO03',
    payload: seedPayload(demoVendor, 'till', '5522114', null, 'TLF-DEMO03'),
    branding: { fg: '#040B16', bg: '#FFFFFF', showLogo: true, caption: 'Scan to pay' },
    status: 'active',
    createdAt: daysAgo(60),
  },
];

const realQrs: QrCode[] = [
  {
    id: 'q_sav_till',
    vendorId: 'v_savannah',
    mode: 'real',
    destinationId: 'd_sav_till',
    type: 'till',
    label: 'Counter Till QR',
    merchantRef: 'TLF-SAV001',
    payload: seedPayload(realVendor, 'till', '8845120', null, 'TLF-SAV001'),
    branding: { fg: '#040B16', bg: '#FFFFFF', showLogo: true, caption: 'Scan to pay Savannah Auto Spares' },
    status: 'active',
    createdAt: daysAgo(180),
  },
  {
    id: 'q_sav_paybill',
    vendorId: 'v_savannah',
    mode: 'real',
    destinationId: 'd_sav_paybill',
    type: 'paybill',
    label: 'Invoice PayBill QR',
    merchantRef: 'TLF-SAV002',
    payload: seedPayload(realVendor, 'paybill', '522800', 'SAV-INV', 'TLF-SAV002'),
    branding: { fg: '#040B16', bg: '#FFFFFF', showLogo: true, caption: 'Scan to pay invoice' },
    status: 'active',
    createdAt: daysAgo(140),
  },
  {
    id: 'q_ace_till',
    vendorId: 'v_ace_laundry',
    mode: 'real',
    destinationId: 'd_ace_till',
    type: 'till',
    label: 'Laundry Counter QR',
    merchantRef: 'TLF-ACE001',
    payload: seedPayload(realVendor2, 'till', '7731204', null, 'TLF-ACE001'),
    branding: { fg: '#040B16', bg: '#FFFFFF', showLogo: true, caption: 'Scan to pay Ace Laundry' },
    status: 'active',
    createdAt: daysAgo(45),
  },
];

const demoAmounts = [2500, 1200, 850, 4300, 600, 7800, 1500, 2300, 990, 4200, 3100, 1800, 2750, 5400, 1250, 3600];
const demoCodes = [
  'RJL4K2M9QA', 'RJK8P1T3XB', 'RJM2N7V5LC', 'RJN6Q4H8ZD', 'RJP1W9S2KE',
  'RJQ5B3G7MF', 'RJR9D1J4NH', 'RJS3F6L8PK', 'RJT7H2C5QM', 'RJV1K8N3RF',
  'RJW5M4P9SG', 'RJX9N1Q6TH', 'RJY3P7R2VJ', 'RJZ7Q5S8WK', 'RKA1R9T4XL',
  'RKB5S2V7YM',
];

const demoMethods: ('till' | 'paybill' | 'pochi')[] = ['till', 'till', 'pochi', 'paybill', 'till', 'paybill', 'till', 'pochi', 'till', 'paybill', 'till', 'till', 'pochi', 'till', 'paybill', 'till'];
const demoStatuses: Transaction['status'][] = ['verified', 'verified', 'awaiting', 'verified', 'recorded', 'verified', 'rejected', 'verified', 'verified', 'awaiting', 'verified', 'recorded', 'verified', 'verified', 'awaiting', 'recorded'];

const demoTransactions: Transaction[] = demoAmounts.map((amount, i) => ({
  id: `tx_demo_${i + 1}`,
  vendorId: 'v_demo',
  mode: 'demo',
  code: demoCodes[i],
  amount,
  method: demoMethods[i],
  customerRef: `DEMO-CUST-${String(101 + i)}`,
  description: ['Lunch order — 4 plates', 'Catering deposit', 'Delivery order', 'Event catering balance', 'Breakfast platter', 'Wedding catering', 'Order refund', 'Office lunch', 'Takeaway combo', 'Corporate order', 'Family platter', 'Walk-in order', 'Delivery — Kilimani', 'Graduation party', 'Supplier deposit', 'Evening rush'][i],
  date: daysAgo(i * 2),
  status: demoStatuses[i],
  source: 'demo',
  createdAt: daysAgo(i * 2),
}));

const realAmounts = [18500, 7200, 14600, 9800, 24000, 4300, 11250, 6400];
const realTx: Transaction[] = realAmounts.map((amount, i) => ({
  id: `tx_real_${i + 1}`,
  vendorId: i < 2 ? 'v_ace_laundry' : 'v_savannah',
  mode: 'real',
  code: ['SKL4M2P9QA', 'SKM8Q1R3XB', 'SKN2P7S5LC', 'SKQ6R4T8ZD', 'SKR1S9V2KE', 'SKS5T3W7MF', 'SKT9V1X4NH', 'SKV3W6Y8PK'][i],
  amount,
  method: (['till', 'paybill', 'till', 'paybill', 'till', 'till', 'paybill', 'till'] as const)[i],
  customerRef: `INV-2026-${String(318 + i)}`,
  description: ['Brake pads + fitting', 'Laundry monthly package', 'Suspension overhaul', 'Laundry — hotel contract', 'Engine service parts', 'Walk-in counter sale', 'Workshop invoice', 'Wiper blades + oil'][i],
  date: daysAgo(i * 3),
  status: (['verified', 'verified', 'awaiting', 'verified', 'verified', 'recorded', 'awaiting', 'verified'] as const)[i],
  source: 'manual',
  createdAt: daysAgo(i * 3),
}));

const tickets: SupportTicket[] = [
  {
    id: 't_1',
    vendorId: 'v_ace_laundry',
    mode: 'real',
    name: 'Faith Wanjiru',
    email: 'hello@acelaundry.co.ke',
    subject: 'Poster sizes for hotel contract',
    message: 'We need a custom A6 card for our hotel laundry contract. Can the poster designer do that?',
    status: 'open',
    createdAt: daysAgo(1),
  },
  {
    id: 't_2',
    vendorId: 'v_demo',
    mode: 'demo',
    name: "Njeri Kamau",
    email: 'demo@techlabs.co.ke',
    subject: 'How do I reconcile demo payments?',
    message: 'Testing the demo mode for an investor pitch. How do I mark a demo payment as verified?',
    status: 'open',
    createdAt: daysAgo(3),
  },
  {
    id: 't_3',
    vendorId: 'v_savannah',
    mode: 'real',
    name: 'Peter Mwangi',
    email: 'accounts@savannahautospares.co.ke',
    subject: 'Adding second PayBill account reference',
    message: 'We have two workshops and want separate account references. Is that supported?',
    status: 'resolved',
    createdAt: daysAgo(8),
  },
];

export function buildSeed(): AppData {
  return {
    vendors: [
      { ...demoVendor, createdAt: demoVendor.createdAt },
      { ...realVendor, createdAt: realVendor.createdAt },
      { ...realVendor2, createdAt: realVendor2.createdAt },
    ],
    destinations: [...demoDestinations, ...realDestinations],
    qrCodes: [...demoQrs, ...realQrs],
    transactions: [...demoTransactions, ...realTx],
    tickets,
  };
}

export const SEED_TIMESTAMP = now;
