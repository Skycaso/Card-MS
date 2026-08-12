export interface Contact {
  id: string;
  name: string;
  company: string;
  title: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  notes: string;
  tags: string[]; // e.g. ["客戶", "展覽"]
  industry: string; // e.g. "科技業", "金融業"
  region: string; // e.g. "台北市", "新竹市"
  isFavorite: boolean;
  cardImageUrl?: string; // base64 or URL of scanned card
  createdDate: string; // YYYY-MM-DD HH:mm
  lastContactDate: string; // YYYY-MM-DD
  contactLogs?: ContactLog[];
}

export interface ContactLog {
  id: string;
  date: string; // YYYY-MM-DD HH:mm
  note: string;
  type: 'call' | 'email' | 'meeting' | 'note';
}

export interface PersonalCard {
  name: string;
  company: string;
  title: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  notes: string;
  avatarUrl?: string;
  socialLine?: string;
  socialLinkedin?: string;
  themeColor?: string;
}

export interface ContactFilter {
  searchQuery: string;
  selectedTag: string;
  selectedIndustry: string;
  selectedRegion: string;
  selectedCompany: string;
  onlyFavorites: boolean;
  sortBy: 'createdDateDesc' | 'createdDateAsc' | 'lastContactDesc' | 'nameAsc' | 'companyAsc';
}

export interface OCRScanResult {
  name: string;
  company: string;
  title: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  notes: string;
  suggestedTags: string[];
  suggestedIndustry: string;
  suggestedRegion: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
}
