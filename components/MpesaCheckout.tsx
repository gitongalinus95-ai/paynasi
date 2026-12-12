import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import {
  Check, ChevronRight, Copy, Info, Lock, Phone, ShieldCheck, Smartphone,
} from 'lucide-react-native';
import { font, radius, shadow, spacing } from '@/constants/theme';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';
import { dialMpesaUssd, MpesaOpenResult, openMpesaApp } from '@/lib/mpesa';
import { METHOD_LABELS, PaymentMethod } from '@/lib/types';
import { formatKES } from '@/lib/format';

// M-Pesa app palette (approximation of the Safaricom M-PESA app look)
const mpesa = {
  green: '#43B02A',
  greenDark: '#2E8B1D',
  greenSoft: '#EAF7E6',
  screen: '#F4F7F3',
  card: '#FFFFFF',
  ink: '#12211A',
  inkSoft: '#5B6B62',
  line: '#E3E9E2',
  red: '#D64545',
};

export interface MpesaCheckoutProps {
  businessName: string;
  logo?: string;
  method: PaymentMethod;
  number: string;
  accountRef?: string | null;
  amount: string;
  onAmountChange: (v: string) => void;
  amountValid: boolean;
  error?: string;
  isDemo?: boolean;
  onCopy: () => void;
  onSimulate?: () => void;
  onHandoff?: (result: MpesaOpenResult) => void;
  onToast?: (message: string) => void;
}

export function MpesaCheckout({
  businessName, logo, method, number, accountRef, amount, onAmountChange, amountValid,
  error, isDemo, onCopy, onSimulate, onHandoff, onToast,
}: MpesaCheckoutProps) {
  const { width } = useWindowDimensions();
  const compact = width < 380;
  const [chooser, setChooser] = useState(false);

  const amt = Number(amount);
  const methodLabel = METHOD_LABELS[method];

  const runApp = async () => {
    const result = await openMpesaApp();
    setChooser(false);
    onHandoff?.(result);
    if (result === 'app') onToast?.('Opening the M-Pesa app…');
    else if (result === 'ussd') onToast?.('Opening your dialler with *334#…');
    else onToast?.('Open your M-Pesa app or dial *334# to pay this merchant.');
  };

  const runUssd = async () => {
    const ok = await dialMpesaUssd();
    setChooser(false);
    onHandoff?.('ussd');
    if (!ok) onToast?.('Dial *334# on your phone to open M-Pesa.');
  };

  return (
    <View style={[styles.shell, compact && { borderRadius: radius.lg }]}>
      {/* M-PESA app header */}
      <View style={styles.appBar}>
        <View style={styles.appBarLeft}>
          <View style={styles.mpesaMark}><Text style={styles.mpesaMarkText}>M</Text></View>
          <View>
            <Text style={styles.mpesaWord}>M-PESA</Text>
            <Text style={styles.mpesaSub}>Lipa na M-PESA</Text>
          </View>
        </View>
        <View style={styles.statusRow}>
          <View style={styles.signal} />
          <Text style={styles.statusText}>Secure</Text>
        </View>
      </View>

      <View style={styles.screen}>
        {isDemo ? (
          <View style={styles.demoTag}><Text style={styles.demoTagText}>DEMO · no real money</Text></View>
        ) : null}

        {/* Merchant payee */}
        <View style={styles.payee}>
          <View style={styles.payeeLogo}><Text style={{ fontSize: 26 }}>{logo || '🏪'}</Text></View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.payeeLabel}>PAYING</Text>
            <Text style={styles.payeeName} numberOfLines={1}>{businessName}</Text>
            <Text style={styles.payeeMeta} numberOfLines={1}>
              {methodLabel} · {number}{method === 'paybill' && accountRef ? ` · Acc ${accountRef}` : ''}
            </Text>
          </View>
          <View style={styles.verified}><Check color={mpesa.green} size={12} /><Text style={styles.verifiedText}>Verified</Text></View>
        </View>

        {/* Amount entry */}
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Enter amount</Text>
          <View style={styles.amountRow}>
            <Text style={styles.currency}>KES</Text>
            <View style={styles.amountInputWrap}>
              <TextInput
                value={amount}
                onChangeText={(t) => onAmountChange(t.replace(/[^0-9.]/g, ''))}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor="#9FB0A6"
                aria-label="Amount in Kenyan Shillings"
                style={[styles.amountInput, { fontSize: compact ? 30 : 36 }]}
              />
            </View>
          </View>
          <View style={styles.quickRow}>
            {[100, 200, 500, 1000, 2500].map((v) => (
              <Pressable key={v} style={[styles.quickChip, amount === String(v) && styles.quickChipActive]} onPress={() => onAmountChange(String(v))}>
                <Text style={[styles.quickChipText, amount === String(v) && { color: mpesa.greenDark }]}>{v.toLocaleString()}</Text>
              </Pressable>
            ))}
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>

        {/* Primary actions */}
        <Pressable
          style={({ pressed }) => [styles.payBtn, (!amountValid) && styles.payBtnDisabled, pressed && { opacity: 0.9 }]}
          onPress={() => {
            if (!amountValid) return;
            if (isDemo) onSimulate?.();
            else setChooser(true);
          }}
        >
          <Text style={styles.payBtnText}>
            {amountValid ? `Pay ${formatKES(amt)}` : 'Enter an amount'}
          </Text>
          <ChevronRight color="#FFFFFF" size={18} />
        </Pressable>

        <View style={styles.secondaryRow}>
          {isDemo ? (
            <Pressable style={styles.secondaryBtn} onPress={onCopy}>
              <Copy color={mpesa.ink} size={15} />
              <Text style={styles.secondaryText}>Copy payment details</Text>
            </Pressable>
          ) : (
            <>
              <Pressable style={styles.secondaryBtn} onPress={() => setChooser(true)}>
                <Phone color={mpesa.ink} size={15} />
                <Text style={styles.secondaryText}>M-Pesa app / dial *334#</Text>
              </Pressable>
              <Pressable style={styles.iconOnly} onPress={onCopy} accessibilityLabel="Copy payment details">
                <Copy color={mpesa.inkSoft} size={16} />
              </Pressable>
            </>
          )}
        </View>

        <View style={styles.safety}>
          <Lock color={mpesa.green} size={13} />
          <Text style={styles.safetyText}>
            {isDemo
              ? 'DEMO journey — a simulated receipt is generated and no real money moves.'
              : 'You confirm with your M-Pesa PIN inside the M-Pesa app. TechLabs never asks for your PIN.'}
          </Text>
        </View>
      </View>

      {/* Choose how to pay */}
      <Modal
        visible={chooser}
        onClose={() => setChooser(false)}
        title="Choose how to pay"
        subtitle={amountValid ? `${formatKES(amt)} to ${businessName}` : businessName}
        footer={<Button label="Cancel" variant="ghost" onPress={() => setChooser(false)} />}
      >
        <View style={{ gap: 10 }}>
          <Text style={styles.chooserIntro}>
            Pay {methodLabel} <Text style={{ fontWeight: font.bold }}>{number}</Text>
            {method === 'paybill' && accountRef ? <> · Account <Text style={{ fontWeight: font.bold }}>{accountRef}</Text></> : null}
            {amountValid ? <> · <Text style={{ fontWeight: font.bold }}>{formatKES(amt)}</Text></> : null}.
          </Text>

          <Pressable style={styles.chooseOption} onPress={runApp}>
            <View style={[styles.chooseIcon, { backgroundColor: mpesa.green }]}>
              <Smartphone color="#FFFFFF" size={20} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.chooseTitle}>Open the M-Pesa app</Text>
              <Text style={styles.chooseDesc}>Jump straight into the M-Pesa app on this phone</Text>
            </View>
            <ChevronRight color="#5E7891" size={18} />
          </Pressable>

          <Pressable style={styles.chooseOption} onPress={runUssd}>
            <View style={[styles.chooseIcon, { backgroundColor: '#102541', borderWidth: 1, borderColor: '#1D3A58' }]}>
              <Phone color="#3DFFA2" size={20} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.chooseTitle}>Dial *334# on this phone</Text>
              <Text style={styles.chooseDesc}>Use the M-Pesa SIM toolkit menu instead</Text>
            </View>
            <ChevronRight color="#5E7891" size={18} />
          </Pressable>

          <Pressable style={styles.chooseOption} onPress={() => { setChooser(false); onCopy(); }}>
            <View style={[styles.chooseIcon, { backgroundColor: '#102541', borderWidth: 1, borderColor: '#1D3A58' }]}>
              <Copy color="#8FA9C0" size={18} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.chooseTitle}>Copy payment details</Text>
              <Text style={styles.chooseDesc}>Paste the number into M-Pesa yourself</Text>
            </View>
            <ChevronRight color="#5E7891" size={18} />
          </Pressable>

          <View style={styles.chooseNote}>
            <Info color="#FFC857" size={14} />
            <Text style={styles.chooseNoteText}>
              After paying, show your M-Pesa confirmation SMS to the merchant. This page does not verify payments and never asks for your PIN.
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    width: '100%', maxWidth: 430, alignSelf: 'center', backgroundColor: mpesa.screen,
    borderRadius: 26, borderWidth: 1, borderColor: '#0E1D2E', overflow: 'hidden', ...shadow.card,
  },
  appBar: {
    backgroundColor: mpesa.green, paddingHorizontal: spacing.lg, paddingVertical: 13,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  appBarLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mpesaMark: { width: 30, height: 30, borderRadius: 8, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  mpesaMarkText: { color: mpesa.green, fontSize: 18, fontWeight: font.black },
  mpesaWord: { color: '#FFFFFF', fontSize: 15, fontWeight: font.black, letterSpacing: 0.4 },
  mpesaSub: { color: 'rgba(255,255,255,0.9)', fontSize: 9.5, fontWeight: font.semi },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  signal: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFFFFF' },
  statusText: { color: 'rgba(255,255,255,0.95)', fontSize: 9.5, fontWeight: font.semi },
  screen: { padding: spacing.lg, gap: 12 },
  demoTag: { alignSelf: 'flex-start', backgroundColor: '#FFF3D6', borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 3 },
  demoTagText: { color: '#8A6200', fontSize: 9, fontWeight: font.bold, letterSpacing: 0.5 },
  payee: {
    flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: mpesa.card,
    borderRadius: 16, padding: 13, borderWidth: 1, borderColor: mpesa.line,
  },
  payeeLogo: { width: 46, height: 46, borderRadius: 13, backgroundColor: mpesa.greenSoft, alignItems: 'center', justifyContent: 'center' },
  payeeLabel: { color: mpesa.inkSoft, fontSize: 8.5, fontWeight: font.bold, letterSpacing: 0.8 },
  payeeName: { color: mpesa.ink, fontSize: 15, fontWeight: font.black },
  payeeMeta: { color: mpesa.inkSoft, fontSize: 10.5, marginTop: 1 },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: mpesa.greenSoft, borderRadius: radius.pill, paddingHorizontal: 7, paddingVertical: 3 },
  verifiedText: { color: mpesa.greenDark, fontSize: 8.5, fontWeight: font.bold },
  amountCard: { backgroundColor: mpesa.card, borderRadius: 16, padding: 15, borderWidth: 1, borderColor: mpesa.line, gap: 8 },
  amountLabel: { color: mpesa.inkSoft, fontSize: 11, fontWeight: font.semi },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  currency: { color: mpesa.green, fontSize: 16, fontWeight: font.black },
  amountInputWrap: { flex: 1, minWidth: 0 },
  amountInput: { width: '100%', color: mpesa.ink, fontWeight: font.black, letterSpacing: -0.5, paddingVertical: 2 },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  quickChip: { borderWidth: 1, borderColor: mpesa.line, backgroundColor: '#F7FAF6', borderRadius: radius.pill, paddingHorizontal: 11, paddingVertical: 5 },
  quickChipActive: { borderColor: mpesa.green, backgroundColor: mpesa.greenSoft },
  quickChipText: { color: mpesa.inkSoft, fontSize: 11, fontWeight: font.semi },
  error: { color: mpesa.red, fontSize: 11 },
  payBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: mpesa.green, borderRadius: 14, paddingVertical: 15,
  },
  payBtnDisabled: { backgroundColor: '#B9C6BD' },
  payBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: font.bold },
  secondaryRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  secondaryBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
    backgroundColor: mpesa.card, borderWidth: 1, borderColor: mpesa.line, borderRadius: 13, paddingVertical: 11,
  },
  secondaryText: { color: mpesa.ink, fontSize: 12, fontWeight: font.semi },
  iconOnly: {
    width: 44, height: 44, borderRadius: 13, backgroundColor: mpesa.card, borderWidth: 1,
    borderColor: mpesa.line, alignItems: 'center', justifyContent: 'center',
  },
  safety: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, paddingTop: 2 },
  safetyText: { color: mpesa.inkSoft, fontSize: 9.5, lineHeight: 14, flex: 1 },
  chooserIntro: { color: '#8FA9C0', fontSize: 12, lineHeight: 18 },
  chooseOption: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#0B1B30',
    borderWidth: 1, borderColor: '#152A42', borderRadius: radius.md, padding: spacing.md,
  },
  chooseIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  chooseTitle: { color: '#FFFFFF', fontSize: 13.5, fontWeight: font.bold },
  chooseDesc: { color: '#5E7891', fontSize: 10.5, marginTop: 2 },
  chooseNote: {
    flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: 'rgba(255,200,87,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,200,87,0.3)', borderRadius: radius.md, padding: spacing.md, marginTop: 2,
  },
  chooseNoteText: { color: '#FFC857', fontSize: 10.5, lineHeight: 16, flex: 1 },
});
