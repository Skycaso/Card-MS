import React from 'react';
import { Camera, CreditCard, Database, FileSpreadsheet, Plus, Share2, Sparkles, Server } from 'lucide-react';
import { SupabaseConfig } from '../types';

interface NavbarProps {
  activeTab: 'contacts' | 'scan' | 'digital_card';
  setActiveTab: (tab: 'contacts' | 'scan' | 'digital_card') => void;
  onOpenAddModal: () => void;
  onOpenExcelModal: () => void;
  onOpenSupabaseModal: () => void;
  supabaseConfig: SupabaseConfig;
  totalContactsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenAddModal,
  onOpenExcelModal,
  onOpenSupabaseModal,
  supabaseConfig,
  totalContactsCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('contacts')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-bold text-xl">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-blue-200 bg-clip-text text-transparent">
                  名片王 CardMind
                </span>
                <span className="text-[10px] uppercase font-semibold tracking-widest bg-blue-500/20 text-blue-300 border border-blue-500/30 px-1.5 py-0.5 rounded">
                  AI OCR
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">智慧名片掃描與聯絡人管理</p>
            </div>
          </div>

          {/* Center Navigation Tabs (Desktop) */}
          <nav className="hidden md:flex items-center space-x-1 bg-slate-800/80 p-1.5 rounded-xl border border-slate-700/60">
            <button
              onClick={() => setActiveTab('contacts')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'contacts'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>名片資料庫</span>
              <span className="ml-1 text-xs px-1.5 py-0.5 rounded-full bg-slate-900/40 text-blue-200">
                {totalContactsCount}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('scan')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'scan'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Camera className="w-4 h-4 text-emerald-400" />
              <span>拍攝名片辨識</span>
            </button>

            <button
              onClick={() => setActiveTab('digital_card')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'digital_card'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Share2 className="w-4 h-4 text-indigo-400" />
              <span>我的電子名片</span>
            </button>
          </nav>

          {/* Right Action Tools */}
          <div className="flex items-center space-x-2">
            {/* Excel Download button */}
            <button
              onClick={onOpenExcelModal}
              title="匯出/匯入 Excel (.xlsx)"
              className="flex items-center space-x-1.5 px-3 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold transition-all"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Excel 匯出</span>
            </button>

            {/* Supabase status button */}
            <button
              onClick={onOpenSupabaseModal}
              title="Supabase 資料庫設定"
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                supabaseConfig.isConnected
                  ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40 hover:bg-emerald-900/50'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <Server className={`w-4 h-4 ${supabaseConfig.isConnected ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span className="hidden md:inline">
                {supabaseConfig.isConnected ? 'Supabase 已連線' : 'Supabase 設定'}
              </span>
              <span
                className={`w-2 h-2 rounded-full ${
                  supabaseConfig.isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                }`}
              />
            </button>

            {/* Manual Add Contact Button */}
            <button
              onClick={onOpenAddModal}
              className="flex items-center space-x-1.5 px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-blue-500/20 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">新增聯絡人</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 px-4 py-2 flex items-center justify-around">
        <button
          onClick={() => setActiveTab('contacts')}
          className={`flex flex-col items-center space-y-1 text-xs font-medium py-1 px-3 rounded-lg ${
            activeTab === 'contacts' ? 'text-blue-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Database className="w-5 h-5" />
          <span>名片庫</span>
        </button>

        <button
          onClick={() => setActiveTab('scan')}
          className={`flex flex-col items-center space-y-1 text-xs font-medium py-1 px-3 rounded-lg ${
            activeTab === 'scan' ? 'text-emerald-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Camera className="w-5 h-5" />
          <span>拍攝名片</span>
        </button>

        <button
          onClick={() => setActiveTab('digital_card')}
          className={`flex flex-col items-center space-y-1 text-xs font-medium py-1 px-3 rounded-lg ${
            activeTab === 'digital_card' ? 'text-indigo-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Share2 className="w-5 h-5" />
          <span>電子名片</span>
        </button>
      </div>
    </header>
  );
};
