import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ADMIN_CREDENTIALS, buildSeed, DEMO_CREDENTIALS } from '@/lib/seed';
import { buildQrPayload, makeMerchantRef } from '@/lib/qr';
import type {
  AppData,
  Destination,
  Mode,
  PaymentMethod,
  QrBranding,
  QrCode,
  Session,
  SupportTicket,
  Transaction,
  TxStatus,
  Vendor,
  VendorPlan,
} from '@/lib/types';

const STORAGE_KEY = 'techlabs_fintech_state_v1';

interface StoredState extends AppData {
  session: Session | null;
  activeMode: Mode;
}

export interface RegisterInput {
  fullName: string;
  businessName: string;
  phone: string;
  email: string;
  password: string;
  location: string;
  county: string;
  category: string;
  logo: string;
  destinationType: PaymentMethod;
  destinationNumber: string;
  destinationAccount?: string;
  destinationDescription?: string;
}

export interface NewDestinationInput {
  type: PaymentMethod;
  businessName: string;
  number: string;
  accountRef?: string;
  description: string;
}

export interface NewQrInput {
  destinationId: string | null;
  type: PaymentMethod | 'general';
  label: string;
  branding: QrBranding;
}

export interface NewTransactionInput {
  code: string;
  amount: number;
  method: PaymentMethod;
  customerRef: string;
  description: string;
  date: string;
  status: TxStatus;
  source?: 'manual' | 'demo';
}

export interface TicketInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
}

interface AppContextValue extends AppData {
  hydrated: boolean;
  session: Session | null;
  activeMode: Mode;
  currentVendor: Vendor | null;
  setActiveMode: (mode: Mode) => void;
  register: (input: RegisterInput) => ActionResult;
  login: (email: string, password: string) => ActionResult;
  loginAdmin: (email: string, password: string) => ActionResult;
  enterDemo: () => void;
  logout: () => void;
  addDestination: (input: NewDestinationInput) => Destination | null;
  updateDestination: (id: string, patch: Partial<Destination>) => void;
  removeDestination: (id: string) => void;
  addQrCode: (input: NewQrInput) => QrCode | null;
  updateQrCode: (id: string, patch: Partial<QrCode>) => void;
  regenerateQrCode: (id: string) => void;
  addTransaction: (input: NewTransactionInput) => Transaction | null;
  addPaymentRecord: (vendorId: string, mode: Mode, input: NewTransactionInput) => Transaction | null;
  updateTransactionStatus: (id: string, status: TxStatus) => void;
  deleteTransaction: (id: string) => void;
  updateProfile: (patch: Partial<Vendor>) => void;
  addTicket: (input: TicketInput) => void;
  resolveTicket: (id: string) => void;
  setVendorStatus: (id: string, status: Vendor['status']) => void;
  setVendorPlan: (id: string, plan: VendorPlan) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(() => buildSeed());
  const [session, setSession] = useState<Session | null>(null);
  const [activeMode, setActiveModeState] = useState<Mode>('real');
  const [hydrated, setHydrated] = useState(false);
  const hydratedRef = useRef(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as StoredState;
          if (parsed && Array.isArray(parsed.vendors)) {
            setData({
              vendors: parsed.vendors,
              destinations: parsed.destinations ?? [],
              qrCodes: parsed.qrCodes ?? [],
              transactions: parsed.transactions ?? [],
              tickets: parsed.tickets ?? [],
            });
            setSession(parsed.session ?? null);
            setActiveModeState(parsed.activeMode ?? parsed.session?.mode ?? 'real');
          }
        }
      } catch {
        // start from seed if storage is corrupt
      } finally {
        hydratedRef.current = true;
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    const payload: StoredState = { ...data, session, activeMode };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {});
  }, [data, session, activeMode, hydrated]);

  const setActiveMode = useCallback((mode: Mode) => {
    setActiveModeState(mode);
  }, []);

  const currentVendor = useMemo(() => {
    if (!session?.vendorId) return null;
    return data.vendors.find((v) => v.id === session.vendorId) ?? null;
  }, [data.vendors, session]);

  const register = useCallback<AppContextValue['register']>((input) => {
    const email = input.email.trim().toLowerCase();
    if (!input.fullName.trim() || !input.businessName.trim() || !email || !input.password) {
      return { ok: false, error: 'Please complete all required fields.' };
    }
    if (input.password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }
    if (data.vendors.some((v) => v.email.toLowerCase() === email)) {
      return { ok: false, error: 'An account with this email already exists. Please sign in.' };
    }
    const nowIso = new Date().toISOString();
    const vendor: Vendor = {
      id: uid('v'),
      mode: 'real',
      fullName: input.fullName.trim(),
      businessName: input.businessName.trim(),
      phone: input.phone.trim(),
      email,
      password: input.password,
      location: input.location.trim(),
      county: input.county,
      category: input.category,
      logo: input.logo || '🏪',
      plan: 'Starter',
      status: 'active',
      createdAt: nowIso,
    };
    const destinations: Destination[] = [];
    if (input.destinationNumber.trim()) {
      destinations.push({
        id: uid('d'),
        vendorId: vendor.id,
        mode: 'real',
        type: input.destinationType,
        businessName: vendor.businessName,
        number: input.destinationNumber.trim(),
        accountRef: input.destinationAccount?.trim() || undefined,
        description: input.destinationDescription?.trim() || 'Primary payment destination',
        createdAt: nowIso,
      });
    }
    setData((d) => ({
      ...d,
      vendors: [vendor, ...d.vendors],
      destinations: [...destinations, ...d.destinations],
    }));
    setSession({ role: 'vendor', vendorId: vendor.id, mode: 'real' });
    setActiveModeState('real');
    return { ok: true };
  }, [data.vendors]);

  const login = useCallback<AppContextValue['login']>((email, password) => {
    const found = data.vendors.find(
      (v) => v.email.toLowerCase() === email.trim().toLowerCase() && v.password === password,
    );
    if (!found) return { ok: false, error: 'Invalid email or password. Demo and real accounts are separate.' };
    if (found.status === 'suspended') return { ok: false, error: 'This account is suspended. Please contact support.' };
    setSession({ role: 'vendor', vendorId: found.id, mode: found.mode });
    setActiveModeState(found.mode);
    return { ok: true };
  }, [data.vendors]);

  const loginAdmin = useCallback<AppContextValue['loginAdmin']>((email, password) => {
    if (email.trim().toLowerCase() === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
      setSession({ role: 'admin', mode: 'real' });
      return { ok: true };
    }
    return { ok: false, error: 'Invalid administrator credentials.' };
  }, []);

  const enterDemo = useCallback(() => {
    setSession({ role: 'vendor', vendorId: 'v_demo', mode: 'demo' });
    setActiveModeState('demo');
  }, []);

  const logout = useCallback(() => {
    setSession(null);
    setActiveModeState('real');
  }, []);

  const addDestination = useCallback<AppContextValue['addDestination']>((input) => {
    if (!currentVendor) return null;
    const dest: Destination = {
      id: uid('d'),
      vendorId: currentVendor.id,
      mode: currentVendor.mode,
      type: input.type,
      businessName: input.businessName || currentVendor.businessName,
      number: input.number.trim(),
      accountRef: input.accountRef?.trim() || undefined,
      description: input.description.trim(),
      createdAt: new Date().toISOString(),
    };
    setData((d) => ({ ...d, destinations: [dest, ...d.destinations] }));
    return dest;
  }, [currentVendor]);

  const updateDestination = useCallback<AppContextValue['updateDestination']>((id, patch) => {
    setData((d) => ({
      ...d,
      destinations: d.destinations.map((dest) => (dest.id === id ? { ...dest, ...patch } : dest)),
    }));
  }, []);

  const removeDestination = useCallback<AppContextValue['removeDestination']>((id) => {
    setData((d) => ({
      ...d,
      destinations: d.destinations.filter((dest) => dest.id !== id),
      qrCodes: d.qrCodes.filter((q) => q.destinationId !== id),
    }));
  }, []);

  const addQrCode = useCallback<AppContextValue['addQrCode']>((input) => {
    if (!currentVendor) return null;
    const merchantRef = makeMerchantRef();
    const dest = input.destinationId
      ? data.destinations.find((d) => d.id === input.destinationId) ?? null
      : null;
    const qr: QrCode = {
      id: uid('q'),
      vendorId: currentVendor.id,
      mode: currentVendor.mode,
      destinationId: input.destinationId,
      type: input.type,
      label: input.label.trim() || 'Merchant QR',
      merchantRef,
      payload: buildQrPayload({
        vendor: currentVendor,
        destination: dest,
        type: input.type,
        merchantRef,
      }),
      branding: input.branding,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    setData((d) => ({ ...d, qrCodes: [qr, ...d.qrCodes] }));
    return qr;
  }, [currentVendor, data.destinations]);

  const updateQrCode = useCallback<AppContextValue['updateQrCode']>((id, patch) => {
    setData((d) => ({
      ...d,
      qrCodes: d.qrCodes.map((q) => (q.id === id ? { ...q, ...patch } : q)),
    }));
  }, []);

  const regenerateQrCode = useCallback<AppContextValue['regenerateQrCode']>((id) => {
    setData((d) => {
      const qr = d.qrCodes.find((q) => q.id === id);
      const vendor = qr ? d.vendors.find((v) => v.id === qr.vendorId) : null;
      if (!qr || !vendor) return d;
      const dest = qr.destinationId ? d.destinations.find((x) => x.id === qr.destinationId) ?? null : null;
      const merchantRef = makeMerchantRef();
      const updated: QrCode = {
        ...qr,
        merchantRef,
        payload: buildQrPayload({ vendor, destination: dest, type: qr.type, merchantRef }),
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      return { ...d, qrCodes: d.qrCodes.map((x) => (x.id === id ? updated : x)) };
    });
  }, []);

  const addTransaction = useCallback<AppContextValue['addTransaction']>((input) => {
    if (!currentVendor) return null;
    const tx: Transaction = {
      id: uid('tx'),
      vendorId: currentVendor.id,
      mode: currentVendor.mode,
      code: input.code.trim().toUpperCase(),
      amount: input.amount,
      method: input.method,
      customerRef: input.customerRef.trim(),
      description: input.description.trim(),
      date: input.date,
      status: input.status,
      source: input.source ?? (currentVendor.mode === 'demo' ? 'demo' : 'manual'),
      createdAt: new Date().toISOString(),
    };
    setData((d) => ({ ...d, transactions: [tx, ...d.transactions] }));
    return tx;
  }, [currentVendor]);

  const addPaymentRecord = useCallback<AppContextValue['addPaymentRecord']>((vendorId, mode, input) => {
    const tx: Transaction = {
      id: uid('tx'),
      vendorId,
      mode,
      code: input.code.trim().toUpperCase(),
      amount: input.amount,
      method: input.method,
      customerRef: input.customerRef.trim(),
      description: input.description.trim(),
      date: input.date,
      status: input.status,
      source: input.source ?? (mode === 'demo' ? 'demo' : 'manual'),
      createdAt: new Date().toISOString(),
    };
    setData((d) => ({ ...d, transactions: [tx, ...d.transactions] }));
    return tx;
  }, []);

  const updateTransactionStatus = useCallback<AppContextValue['updateTransactionStatus']>((id, status) => {
    setData((d) => ({
      ...d,
      transactions: d.transactions.map((t) => (t.id === id ? { ...t, status } : t)),
    }));
  }, []);

  const deleteTransaction = useCallback<AppContextValue['deleteTransaction']>((id) => {
    setData((d) => ({ ...d, transactions: d.transactions.filter((t) => t.id !== id) }));
  }, []);

  const updateProfile = useCallback<AppContextValue['updateProfile']>((patch) => {
    if (!currentVendor) return;
    setData((d) => ({
      ...d,
      vendors: d.vendors.map((v) => (v.id === currentVendor.id ? { ...v, ...patch } : v)),
    }));
  }, [currentVendor]);

  const addTicket = useCallback<AppContextValue['addTicket']>((input) => {
    const ticket: SupportTicket = {
      id: uid('t'),
      vendorId: currentVendor?.id ?? null,
      mode: currentVendor?.mode ?? activeMode,
      name: input.name,
      email: input.email,
      subject: input.subject,
      message: input.message,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    setData((d) => ({ ...d, tickets: [ticket, ...d.tickets] }));
  }, [activeMode, currentVendor]);

  const resolveTicket = useCallback<AppContextValue['resolveTicket']>((id) => {
    setData((d) => ({
      ...d,
      tickets: d.tickets.map((t) => (t.id === id ? { ...t, status: t.status === 'open' ? 'resolved' : 'open' } : t)),
    }));
  }, []);

  const setVendorStatus = useCallback<AppContextValue['setVendorStatus']>((id, status) => {
    setData((d) => ({
      ...d,
      vendors: d.vendors.map((v) => (v.id === id ? { ...v, status } : v)),
    }));
  }, []);

  const setVendorPlan = useCallback<AppContextValue['setVendorPlan']>((id, plan) => {
    setData((d) => ({
      ...d,
      vendors: d.vendors.map((v) => (v.id === id ? { ...v, plan } : v)),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const seed = buildSeed();
    setData((d) => ({
      ...d,
      vendors: [...d.vendors.filter((v) => v.mode !== 'demo'), ...seed.vendors.filter((v) => v.mode === 'demo')],
      destinations: [...d.destinations.filter((x) => x.mode !== 'demo'), ...seed.destinations.filter((x) => x.mode === 'demo')],
      qrCodes: [...d.qrCodes.filter((x) => x.mode !== 'demo'), ...seed.qrCodes.filter((x) => x.mode === 'demo')],
      transactions: [...d.transactions.filter((x) => x.mode !== 'demo'), ...seed.transactions.filter((x) => x.mode === 'demo')],
      tickets: [...d.tickets.filter((x) => x.mode !== 'demo'), ...seed.tickets.filter((x) => x.mode === 'demo')],
    }));
  }, []);

  const value = useMemo<AppContextValue>(() => ({
    ...data,
    hydrated,
    session,
    activeMode,
    currentVendor,
    setActiveMode,
    register,
    login,
    loginAdmin,
    enterDemo,
    logout,
    addDestination,
    updateDestination,
    removeDestination,
    addQrCode,
    updateQrCode,
    regenerateQrCode,
    addTransaction,
    addPaymentRecord,
    updateTransactionStatus,
    deleteTransaction,
    updateProfile,
    addTicket,
    resolveTicket,
    setVendorStatus,
    setVendorPlan,
    resetDemoData,
  }), [
    data, hydrated, session, activeMode, currentVendor, setActiveMode, register, login, loginAdmin,
    enterDemo, logout, addDestination, updateDestination, removeDestination, addQrCode, updateQrCode,
    regenerateQrCode, addTransaction, addPaymentRecord, updateTransactionStatus, deleteTransaction, updateProfile,
    addTicket, resolveTicket, setVendorStatus, setVendorPlan, resetDemoData,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export { DEMO_CREDENTIALS };
