export type Mode = 'real' | 'demo';

export type PaymentMethod = 'till' | 'paybill' | 'pochi';

export type TxStatus = 'recorded' | 'awaiting' | 'verified' | 'rejected';

export type VendorPlan = 'Starter' | 'Growth' | 'Business';

export interface Vendor {
  id: string;
  mode: Mode;
  fullName: string;
  businessName: string;
  phone: string;
  email: string;
  password: string;
  location: string;
  county: string;
  category: string;
  logo: string;
  plan: VendorPlan;
  status: 'active' | 'suspended';
  createdAt: string;
}

export interface Destination {
  id: string;
  vendorId: string;
  mode: Mode;
  type: PaymentMethod;
  businessName: string;
  number: string;
  accountRef?: string;
  description: string;
  createdAt: string;
}

export interface QrBranding {
  fg: string;
  bg: string;
  showLogo: boolean;
  caption: string;
}

export interface QrCode {
  id: string;
  vendorId: string;
  mode: Mode;
  destinationId: string | null;
  type: PaymentMethod | 'general';
  label: string;
  merchantRef: string;
  payload: string;
  branding: QrBranding;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface Transaction {
  id: string;
  vendorId: string;
  mode: Mode;
  code: string;
  amount: number;
  method: PaymentMethod;
  customerRef: string;
  description: string;
  date: string;
  status: TxStatus;
  source: 'manual' | 'demo';
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  vendorId: string | null;
  mode: Mode;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface AppData {
  vendors: Vendor[];
  destinations: Destination[];
  qrCodes: QrCode[];
  transactions: Transaction[];
  tickets: SupportTicket[];
}

export interface Session {
  role: 'vendor' | 'admin';
  vendorId?: string;
  mode: Mode;
}

export interface AppState extends AppData {
  session: Session | null;
  hydrated: boolean;
}

export const METHOD_LABELS: Record<PaymentMethod, string> = {
  till: 'M-Pesa Till Number',
  paybill: 'M-Pesa PayBill',
  pochi: 'Pochi la Biashara',
};

export const METHOD_SHORT: Record<PaymentMethod, string> = {
  till: 'Till',
  paybill: 'PayBill',
  pochi: 'Pochi',
};

export const STATUS_LABELS: Record<TxStatus, string> = {
  recorded: 'Recorded',
  awaiting: 'Awaiting verification',
  verified: 'Verified by merchant',
  rejected: 'Rejected',
};

export const COUNTIES = [
  'Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Uasin Gishu', 'Kiambu', 'Machakos',
  'Kajiado', 'Meru', 'Nyeri', 'Kakamega', 'Bungoma', 'Kisii', 'Kilifi', 'Lamu',
  'Garissa', 'Embu', 'Tharaka-Nithi', 'Kericho', 'Bomet', 'Narok', 'Laikipia',
  'Murang\'a', 'Kirinyaga', 'Nyandarua', 'Nyahururu', 'Vihiga', 'Busia', 'Siaya',
  'Homa Bay', 'Migori', 'Kitui', 'Makueni', 'Taita-Taveta', 'Kwale', 'Tana River',
  'Isiolo', 'Marsabit', 'Mandera', 'Wajir', 'Turkana', 'West Pokot', 'Samburu',
  'Trans Nzoia', 'Nandi', 'Elgeyo-Marakwet', 'Baringo', 'Turkana',
];

export const CATEGORIES = [
  'Food & Beverage', 'Retail & Shop', 'Salon & Beauty', 'Hardware & Construction',
  'Transport & Logistics', 'Health & Pharmacy', 'Electronics', 'Fashion & Apparel',
  'Agriculture', 'Education', 'Professional Services', 'Entertainment',
  'Accommodation', 'Automotive', 'Other',
];

export const PLANS: { name: VendorPlan; price: string; features: string[] }[] = [
  {
    name: 'Starter',
    price: 'Free',
    features: ['1 merchant account', '3 payment destinations', 'Unlimited QR codes', 'Manual payment records'],
  },
  {
    name: 'Growth',
    price: 'KES 1,500 / mo',
    features: ['Everything in Starter', 'Poster designer', 'PDF & Excel exports', 'Priority support'],
  },
  {
    name: 'Business',
    price: 'KES 4,500 / mo',
    features: ['Everything in Growth', 'Multiple staff accounts', 'Branded QR posters', 'Dedicated onboarding'],
  },
];
