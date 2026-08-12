import { Contact, PersonalCard } from '../types';
import { INITIAL_PERSONAL_CARD, SAMPLE_CONTACTS } from './sampleData';
import { fetchContactsFromSupabase, syncLocalContactsToSupabase } from './supabase';

const CONTACTS_KEY = 'cardmind_contacts_data';
const PERSONAL_CARD_KEY = 'cardmind_personal_card_data';

export function loadContactsFromStorage(): Contact[] {
  const data = localStorage.getItem(CONTACTS_KEY);
  if (!data) {
    // Save sample contacts initially
    localStorage.setItem(CONTACTS_KEY, JSON.stringify(SAMPLE_CONTACTS));
    return SAMPLE_CONTACTS;
  }
  try {
    return JSON.parse(data);
  } catch {
    return SAMPLE_CONTACTS;
  }
}

export function saveContactsToStorage(contacts: Contact[]) {
  localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
  // Background trigger Supabase sync if enabled
  syncLocalContactsToSupabase(contacts).catch(() => {});
}

export function loadPersonalCardFromStorage(): PersonalCard {
  const data = localStorage.getItem(PERSONAL_CARD_KEY);
  if (!data) {
    localStorage.setItem(PERSONAL_CARD_KEY, JSON.stringify(INITIAL_PERSONAL_CARD));
    return INITIAL_PERSONAL_CARD;
  }
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_PERSONAL_CARD;
  }
}

export function savePersonalCardToStorage(card: PersonalCard) {
  localStorage.setItem(PERSONAL_CARD_KEY, JSON.stringify(card));
}

/**
 * Sync logic attempt on app load
 */
export async function initializeContactsWithSupabase(): Promise<Contact[]> {
  const localContacts = loadContactsFromStorage();
  const remoteContacts = await fetchContactsFromSupabase();
  
  if (remoteContacts && remoteContacts.length > 0) {
    saveContactsToStorage(remoteContacts);
    return remoteContacts;
  } else if (localContacts.length > 0) {
    // Sync local to remote
    await syncLocalContactsToSupabase(localContacts);
  }
  return localContacts;
}
