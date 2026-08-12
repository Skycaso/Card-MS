import { Contact, PersonalCard } from '../types';

/**
 * Generates standard vCard 3.0 formatted text string
 */
export function generateVCard(contact: Contact | PersonalCard): string {
  const lines: string[] = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${contact.name || ''};;;;`,
    `FN:${contact.name || ''}`,
    `ORG:${contact.company || ''}`,
    `TITLE:${contact.title || ''}`,
    `TEL;TYPE=WORK,VOICE:${contact.phone || ''}`,
    `EMAIL;TYPE=PREF,INTERNET:${contact.email || ''}`,
    `ADR;TYPE=WORK:;;${contact.address || ''};;;;`,
    `URL:${contact.website || ''}`,
    `NOTE:${contact.notes || ''}`,
    'END:VCARD'
  ];

  return lines.join('\r\n');
}

/**
 * Triggers browser file download for a generated vCard file
 */
export function downloadVCard(contact: Contact | PersonalCard, filename?: string) {
  const vCardContent = generateVCard(contact);
  const blob = new Blob([vCardContent], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || `${contact.name || 'contact'}_card.vcf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
