import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { CameraScanner } from './components/CameraScanner';
import { ScanReviewModal } from './components/ScanReviewModal';
import { ContactCard } from './components/ContactCard';
import { ContactDetailModal } from './components/ContactDetailModal';
import { ContactFormModal } from './components/ContactFormModal';
import { CategoryFilter } from './components/CategoryFilter';
import { DigitalCardShare } from './components/DigitalCardShare';
import { SupabaseModal } from './components/SupabaseModal';
import { ExportImportModal } from './components/ExportImportModal';
import { Contact, ContactFilter, OCRScanResult, PersonalCard, SupabaseConfig } from './types';
import {
  loadContactsFromStorage,
  saveContactsToStorage,
  loadPersonalCardFromStorage,
  savePersonalCardToStorage,
  initializeContactsWithSupabase,
} from './lib/storage';
import { getSupabaseConfig } from './lib/supabase';
import { Plus, Camera, Sparkles, Database, CheckCircle, SearchX } from 'lucide-react';

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [personalCard, setPersonalCard] = useState<PersonalCard>(loadPersonalCardFromStorage());
  const [supabaseConfig, setSupabaseConfig] = useState<SupabaseConfig>(getSupabaseConfig());

  const [activeTab, setActiveTab] = useState<'contacts' | 'scan' | 'digital_card'>('contacts');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filter state
  const [filter, setFilter] = useState<ContactFilter>({
    searchQuery: '',
    selectedTag: '',
    selectedIndustry: '',
    selectedRegion: '',
    selectedCompany: '',
    onlyFavorites: false,
    sortBy: 'createdDateDesc',
  });

  // Modal states
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [isAddingContact, setIsAddingContact] = useState<boolean>(false);
  const [scanReviewData, setScanReviewData] = useState<{ result: OCRScanResult; image: string } | null>(null);
  const [showSupabaseModal, setShowSupabaseModal] = useState<boolean>(false);
  const [showExcelModal, setShowExcelModal] = useState<boolean>(false);

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // Initialize data
  useEffect(() => {
    initializeContactsWithSupabase().then((loaded) => {
      setContacts(loaded);
    });
  }, []);

  // Save contacts on update
  const updateContactsState = (newContacts: Contact[]) => {
    setContacts(newContacts);
    saveContactsToStorage(newContacts);
  };

  // Handlers
  const handleToggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = contacts.map((c) => (c.id === id ? { ...c, isFavorite: !c.isFavorite } : c));
    updateContactsState(updated);
    if (selectedContact && selectedContact.id === id) {
      setSelectedContact({ ...selectedContact, isFavorite: !selectedContact.isFavorite });
    }
  };

  const handleQuickUpdateLastContactDate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const today = new Date().toISOString().slice(0, 10);
    const nowTime = new Date().toLocaleString('sv').slice(0, 16);

    const updated = contacts.map((c) => {
      if (c.id === id) {
        const newLog = {
          id: `log-${Date.now()}`,
          date: nowTime,
          note: '更新最後聯絡時間',
          type: 'call' as const,
        };
        return {
          ...c,
          lastContactDate: today,
          contactLogs: [newLog, ...(c.contactLogs || [])],
        };
      }
      return c;
    });

    updateContactsState(updated);
    showToast('已更新最後聯絡日期為今天！');
  };

  const handleSaveContact = (contactToSave: Contact) => {
    const exists = contacts.some((c) => c.id === contactToSave.id);
    let updatedList: Contact[];
    if (exists) {
      updatedList = contacts.map((c) => (c.id === contactToSave.id ? contactToSave : c));
      showToast('聯絡人資料已更新！');
    } else {
      updatedList = [contactToSave, ...contacts];
      showToast('成功新增聯絡人！');
    }
    updateContactsState(updatedList);
    setEditingContact(null);
    setIsAddingContact(false);
    setScanReviewData(null);
    if (selectedContact?.id === contactToSave.id) {
      setSelectedContact(contactToSave);
    }
  };

  const handleDeleteContact = (id: string) => {
    if (confirm('確定要刪除此聯絡人嗎？此操作無法復原。')) {
      const updatedList = contacts.filter((c) => c.id !== id);
      updateContactsState(updatedList);
      setSelectedContact(null);
      showToast('已刪除該名片聯絡人');
    }
  };

  const handleScanComplete = (result: OCRScanResult, cardImageUrl: string) => {
    setScanReviewData({ result, image: cardImageUrl });
  };

  const handleSavePersonalCard = (updatedCard: PersonalCard) => {
    setPersonalCard(updatedCard);
    savePersonalCardToStorage(updatedCard);
    showToast('已儲存個人電子名片資訊！');
  };

  // Derive unique categories for filter options
  const allTags = useMemo(() => {
    const set = new Set<string>();
    contacts.forEach((c) => c.tags?.forEach((t) => set.add(t)));
    return Array.from(set);
  }, [contacts]);

  const allCompanies = useMemo(() => {
    const set = new Set<string>();
    contacts.forEach((c) => {
      if (c.company) set.add(c.company);
    });
    return Array.from(set);
  }, [contacts]);

  const allIndustries = useMemo(() => {
    const set = new Set<string>();
    contacts.forEach((c) => {
      if (c.industry) set.add(c.industry);
    });
    return Array.from(set);
  }, [contacts]);

  const allRegions = useMemo(() => {
    const set = new Set<string>();
    contacts.forEach((c) => {
      if (c.region) set.add(c.region);
    });
    return Array.from(set);
  }, [contacts]);

  // Filtered & Sorted contacts
  const filteredContacts = useMemo(() => {
    return contacts
      .filter((c) => {
        // Query search
        if (filter.searchQuery.trim()) {
          const q = filter.searchQuery.toLowerCase().trim();
          const matchName = c.name.toLowerCase().includes(q);
          const matchComp = c.company.toLowerCase().includes(q);
          const matchTitle = c.title.toLowerCase().includes(q);
          const matchPhone = c.phone.toLowerCase().includes(q);
          const matchEmail = c.email.toLowerCase().includes(q);
          const matchNotes = c.notes.toLowerCase().includes(q);
          if (!(matchName || matchComp || matchTitle || matchPhone || matchEmail || matchNotes)) {
            return false;
          }
        }
        // Favorites
        if (filter.onlyFavorites && !c.isFavorite) return false;
        // Tag
        if (filter.selectedTag && !c.tags?.includes(filter.selectedTag)) return false;
        // Company
        if (filter.selectedCompany && c.company !== filter.selectedCompany) return false;
        // Industry
        if (filter.selectedIndustry && c.industry !== filter.selectedIndustry) return false;
        // Region
        if (filter.selectedRegion && c.region !== filter.selectedRegion) return false;

        return true;
      })
      .sort((a, b) => {
        if (filter.sortBy === 'createdDateDesc') {
          return (b.createdDate || '').localeCompare(a.createdDate || '');
        }
        if (filter.sortBy === 'createdDateAsc') {
          return (a.createdDate || '').localeCompare(b.createdDate || '');
        }
        if (filter.sortBy === 'lastContactDesc') {
          return (b.lastContactDate || '').localeCompare(a.lastContactDate || '');
        }
        if (filter.sortBy === 'nameAsc') {
          return a.name.localeCompare(b.name, 'zh-Hant');
        }
        if (filter.sortBy === 'companyAsc') {
          return (a.company || '').localeCompare(b.company || '', 'zh-Hant');
        }
        return 0;
      });
  }, [contacts, filter]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white pb-20 md:pb-8">
      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAddModal={() => setIsAddingContact(true)}
        onOpenExcelModal={() => setShowExcelModal(true)}
        onOpenSupabaseModal={() => setShowSupabaseModal(true)}
        supabaseConfig={supabaseConfig}
        totalContactsCount={contacts.length}
      />

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Toast alert */}
        {toast && (
          <div className="fixed top-20 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center space-x-2 text-xs font-bold animate-bounce">
            <CheckCircle className="w-4 h-4" />
            <span>{toast}</span>
          </div>
        )}

        {/* TAB 1: 名片資料庫 */}
        {activeTab === 'contacts' && (
          <div className="space-y-6">
            {/* Category & Search Filter Bar */}
            <CategoryFilter
              filter={filter}
              setFilter={setFilter}
              allTags={allTags}
              allCompanies={allCompanies}
              allIndustries={allIndustries}
              allRegions={allRegions}
              viewMode={viewMode}
              setViewMode={setViewMode}
              totalFilteredCount={filteredContacts.length}
            />

            {/* Contact Grid / List */}
            {filteredContacts.length > 0 ? (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6'
                    : 'space-y-3'
                }
              >
                {filteredContacts.map((contact) => (
                  <ContactCard
                    key={contact.id}
                    contact={contact}
                    viewMode={viewMode}
                    onSelect={setSelectedContact}
                    onToggleFavorite={handleToggleFavorite}
                    onQuickUpdateContactDate={handleQuickUpdateLastContactDate}
                  />
                ))}
              </div>
            ) : (
              /* Empty state */
              <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4 my-8">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                  <SearchX className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">找不到符合條件的名片聯絡人</h3>
                  <p className="text-xs text-slate-500 mt-1 font-medium">
                    試著調整搜尋關鍵字、清除分類篩選，或是拍攝新名片！
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('scan')}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs shadow-sm flex items-center space-x-2 transition cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>開啟相機拍攝名片</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: 拍攝名片掃描 */}
        {activeTab === 'scan' && (
          <CameraScanner onScanComplete={handleScanComplete} />
        )}

        {/* TAB 3: 我的電子名片 */}
        {activeTab === 'digital_card' && (
          <DigitalCardShare
            personalCard={personalCard}
            onSavePersonalCard={handleSavePersonalCard}
          />
        )}
      </main>

      {/* Modals & Overlays */}
      {scanReviewData && (
        <ScanReviewModal
          scanResult={scanReviewData.result}
          cardImageUrl={scanReviewData.image}
          onSave={handleSaveContact}
          onCancel={() => setScanReviewData(null)}
        />
      )}

      {selectedContact && (
        <ContactDetailModal
          contact={selectedContact}
          onClose={() => setSelectedContact(null)}
          onEdit={(c) => {
            setSelectedContact(null);
            setEditingContact(c);
          }}
          onDelete={handleDeleteContact}
          onUpdateContact={handleSaveContact}
          onToggleFavorite={(id) => handleToggleFavorite(id)}
        />
      )}

      {(isAddingContact || editingContact) && (
        <ContactFormModal
          initialContact={editingContact}
          onSave={handleSaveContact}
          onCancel={() => {
            setIsAddingContact(false);
            setEditingContact(null);
          }}
        />
      )}

      {showSupabaseModal && (
        <SupabaseModal
          config={supabaseConfig}
          onUpdateConfig={setSupabaseConfig}
          contacts={contacts}
          onContactsUpdated={(updated) => updateContactsState(updated)}
          onClose={() => setShowSupabaseModal(false)}
        />
      )}

      {showExcelModal && (
        <ExportImportModal
          allContacts={contacts}
          filteredContacts={filteredContacts}
          onClose={() => setShowExcelModal(false)}
        />
      )}
    </div>
  );
}
