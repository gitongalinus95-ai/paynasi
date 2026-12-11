import React from 'react';
import { LegalPage } from '@/components/LegalPage';
import { CUSTOMER_CARE } from '@/constants/contact';

export default function PrivacyScreen() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="This policy explains what personal and business data TECHLABS FINTECH collects, why we collect it, and the choices you have. We handle personal data in line with the Kenya Data Protection Act, 2019."
      sections={[
        {
          title: 'Who we are',
          body: [
            `TECHLABS FINTECH is a product of TechLabs, based in Kenya. For privacy questions, contact our support team at ${CUSTOMER_CARE.email} or call customer care on ${CUSTOMER_CARE.display}.`,
          ],
        },
        {
          title: 'Data we collect',
          body: [
            'Account data: your full name, business name, email address, phone number, password, business location, county and business category.',
            'Payment destination data: M-Pesa Till numbers, PayBill numbers, account references and registered Pochi la Biashara phone numbers that you choose to register.',
            'Payment records: transaction codes, amounts, payment methods, customer references, descriptions, dates and statuses that you enter manually.',
            'Support data: messages you send to our support team, and the contact details you include.',
            'Usage data: basic technical information needed to operate and secure the platform, such as session data and device/browser information.',
          ],
        },
        {
          title: 'Data we never collect',
          body: [
            'We never ask for or collect customer M-Pesa PINs, OTPs, Safaricom passwords, Daraja API keys or any M-Pesa developer credentials.',
            'We do not hold customer funds, card numbers, bank account credentials or wallet balances, because we do not process payments.',
          ],
        },
        {
          title: 'How we use your data',
          body: [
            'To create and secure your account, authenticate you and provide the dashboard.',
            'To generate QR codes and customer payment pages containing your merchant payment information.',
            'To store and display the payment records you enter, and to produce the exports you request.',
            'To respond to support requests, manage subscriptions, prevent fraud and comply with legal obligations.',
          ],
        },
        {
          title: 'Lawful bases',
          body: [
            'We process account and destination data to perform our contract with you. We process security, fraud-prevention and legal-retention data to comply with legal obligations and our legitimate interests. Where consent is required, we will ask for it clearly and you may withdraw it.',
          ],
        },
        {
          title: 'Sharing your data',
          body: [
            'We do not sell your personal data. We may share data with service providers that host and secure the platform, subject to confidentiality obligations. We do not share payment records with Safaricom because we do not integrate with Safaricom systems.',
            'We may disclose data if required by law, a court order or a lawful regulatory request, or to protect the rights and safety of merchants and customers.',
          ],
        },
        {
          title: 'Storage and security',
          body: [
            'Data is stored in access-controlled systems. In this preview environment, account and record data is stored in your device\'s local application storage. In a production deployment, data would be held in an encrypted PostgreSQL database with access controls and audit logging.',
            'Passwords are used to authenticate access. Never reuse your M-Pesa password or PIN as your platform password.',
          ],
        },
        {
          title: 'Retention',
          body: [
            'We retain account data while your account is active and for a reasonable period afterwards to meet legal, tax and dispute-resolution obligations. You may request deletion, subject to those obligations.',
          ],
        },
        {
          title: 'Your rights',
          body: [
            'Under the Kenya Data Protection Act, 2019, you may request access to your personal data, correction of inaccurate data, deletion where applicable, restriction of processing, and portability of data you provided. You may also object to certain processing.',
            'To exercise a right, email support@techlabs.co.ke. We may need to verify your identity before acting on a request.',
          ],
        },
        {
          title: 'Cookies and analytics',
          body: [
            'This preview may use local storage to keep you signed in and to retain your records between visits. We do not use advertising trackers. If analytics are added in production, this policy will be updated and, where required, consent will be requested.',
          ],
        },
        {
          title: 'Children',
          body: [
            'The platform is for businesses and is not directed at children. We do not knowingly collect personal data from anyone under 18.',
          ],
        },
        {
          title: 'Changes to this policy',
          body: [
            'We may update this policy as the platform evolves. Material changes will be communicated through the platform or by email. The "last updated" date above shows the current version.',
          ],
        },
        {
          title: 'Complaints',
          body: [
            `If you are unhappy with how we handle your data, contact us first at ${CUSTOMER_CARE.email} or ${CUSTOMER_CARE.display}. You also have the right to complain to the Office of the Data Protection Commissioner (ODPC) in Kenya.`,
          ],
        },
      ]}
    />
  );
}