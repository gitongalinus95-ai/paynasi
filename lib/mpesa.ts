import { Linking, Platform } from 'react-native';

// M-Pesa does not publish an official public deep-link/URL scheme. These are
// best-effort known variants used only to hand the customer over to the M-Pesa
// app on their own phone. If nothing opens, we fall back to USSD (*334#) or
// clear manual instructions. TECHLABS FINTECH never processes the payment and
// never sees the customer's PIN.

const MPESA_ANDROID_PACKAGE = 'com.safaricom.mpesa.lifestyle';

export const MPESA_USSD = '*334#';

export type MpesaOpenResult = 'app' | 'ussd' | 'manual';

function androidDeepLinks(): string[] {
  return [
    `intent://#Intent;package=${MPESA_ANDROID_PACKAGE};end`,
    `intent://#Intent;scheme=mpesa;package=${MPESA_ANDROID_PACKAGE};end`,
    'mpesa://',
  ];
}

function iosDeepLinks(): string[] {
  return ['mpesa://', 'mpesalifestyle://', 'mpesa://home'];
}

function isMobileWeb(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

/**
 * Try to open the M-Pesa app on the customer's device.
 * Returns how the hand-off went so the UI can coach the next step.
 */
export async function openMpesaApp(): Promise<MpesaOpenResult> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return 'manual';

    // Desktop browsers cannot open a phone app; show manual guidance instead.
    if (!isMobileWeb()) return 'manual';

    const android = /Android/i.test(navigator.userAgent);
    const links = android ? androidDeepLinks() : iosDeepLinks();

    for (const url of links) {
      try {
        // Navigating the top window triggers the app hand-off on mobile browsers.
        window.location.href = url;
        return 'app';
      } catch {
        // try the next variant
      }
    }
    return 'manual';
  }

  if (Platform.OS === 'android') {
    for (const url of androidDeepLinks()) {
      try {
        await Linking.openURL(url);
        return 'app';
      } catch {
        // try the next variant
      }
    }
  } else {
    for (const url of iosDeepLinks()) {
      try {
        const can = await Linking.canOpenURL(url);
        if (can) {
          await Linking.openURL(url);
          return 'app';
        }
      } catch {
        // try the next variant
      }
    }
  }

  // Last resort: open the phone dialer on the USSD code.
  try {
    await Linking.openURL(`tel:${encodeURIComponent(MPESA_USSD)}`);
    return 'ussd';
  } catch {
    return 'manual';
  }
}

export async function dialMpesaUssd(): Promise<boolean> {
  try {
    await Linking.openURL(`tel:${encodeURIComponent(MPESA_USSD)}`);
    return true;
  } catch {
    return false;
  }
}
