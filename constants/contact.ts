export const CUSTOMER_CARE = {
  raw: '0719197762',
  display: '0719 197 762',
  tel: '+254719197762',
  hours: 'Mon–Sat, 8am–6pm EAT',
  email: 'support@techlabs.co.ke',
} as const;

export const telHref = `tel:${CUSTOMER_CARE.tel}`;