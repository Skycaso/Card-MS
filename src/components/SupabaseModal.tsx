import React, { useState } from 'react';
import { X, Server, Check, Copy, RefreshCw, AlertCircle, Sparkles, Database, ExternalLink } from 'lucide-react';
import { SupabaseConfig, Contact } from '../types';
import {
  saveSupabaseConfig,
  testSupabaseConnection,
  SUPABASE_SQL_SCHEMA,
  syncLocalContactsToSupabase,
  fetchContactsFromSupabase,
  sanitizeSupabaseUrl,
  sanitizeAnonKey,
} from '../lib/supabase';

interface SupabaseModalProps {
  config: SupabaseConfig;
  onUpdateConfig: (config: SupabaseConfig) => void;
  contacts: Contact[];
  onContactsUpdated: (updated: Contact[]) => void;
  onClose: () => void;
}

export const SupabaseModal: React.FC<SupabaseModalProps> = ({
  config,
  onUpdateConfig,
  contacts,
  onContactsUpdated,
  onClose,
}) => {
  const [urlInput, setUrlInput] = useState(config.url);
  const [keyInput, setKeyInput] = useState(config.anonKey);
  const [testing, setTesting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const handleTestAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setTesting(true);
    setStatusMsg({ type: 'info', text: '正在測試 Supabase 連線與資料表權限...' });

    const cleanUrl = sanitizeSupabaseUrl(urlInput);
    const cleanKey = sanitizeAnonKey(keyInput);
    setUrlInput(cleanUrl);
    setKeyInput(cleanKey);

    const res = await testSupabaseConnection(cleanUrl, cleanKey);
    if (res.ok) {
      const newConfig: SupabaseConfig = {
        url: cleanUrl,
        anonKey: cleanKey,
        isConnected: true,
      };
      saveSupabaseConfig(newConfig);
      onUpdateConfig(newConfig);

      // Auto sync local contacts to remote
      setStatusMsg({ type: 'info', text: '連線與資料表正常！正在自動將本地名片同步至 Supabase...' });
      const syncResult = await syncLocalContactsToSupabase(contacts);
      if (syncResult.success) {
        setStatusMsg({
          type: 'success',
          text: `Supabase 設定完成！已成功將 ${syncResult.count} 筆名片寫入雲端資料庫。`,
        });
      } else {
        setStatusMsg({
          type: 'error',
          text: `連線成功，但寫入失敗：${syncResult.error}`,
        });
      }
    } else {
      // Save config as not connected
      const newConfig: SupabaseConfig = {
        url: cleanUrl,
        anonKey: cleanKey,
        isConnected: false,
      };
      saveSupabaseConfig(newConfig);
      onUpdateConfig(newConfig);

      setStatusMsg({
        type: 'error',
        text: res.message,
      });
    }
    setTesting(false);
  };

  const handleSyncToSupabase = async () => {
    setSyncing(true);
    setStatusMsg({ type: 'info', text: '正在將本地名片同步至 Supabase 雲端資料庫...' });
    const result = await syncLocalContactsToSupabase(contacts);
    if (result.success) {
      setStatusMsg({ type: 'success', text: `成功同步 ${result.count} 筆資料至 Supabase 資料庫！` });
    } else {
      setStatusMsg({ type: 'error', text: `同步失敗：${result.error}` });
    }
    setSyncing(false);
  };

  const handleFetchFromSupabase = async () => {
    setSyncing(true);
    setStatusMsg({ type: 'info', text: '正在從 Supabase 讀取最新聯絡人資料...' });
    const { data: remote, error } = await fetchContactsFromSupabase();
    if (remote) {
      onContactsUpdated(remote);
      setStatusMsg({ type: 'success', text: `成功從 Supabase 載入 ${remote.length} 筆聯絡人！` });
    } else {
      setStatusMsg({ type: 'error', text: `無法讀取資料：${error || '請確認 public.contacts 資料表已建立。'}` });
    }
    setSyncing(false);
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden my-8 text-slate-800">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-white">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Supabase 雲端資料庫整合與設定</h3>
              <p className="text-xs text-slate-500 font-medium">連接你的 Supabase 專案以實現雲端備份與多端同步</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto text-xs">
          {/* Status Alert */}
          {statusMsg && (
            <div
              className={`p-3.5 rounded-xl border flex items-center space-x-2 text-xs font-semibold ${
                statusMsg.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : statusMsg.type === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-indigo-50 border-indigo-200 text-indigo-700'
              }`}
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{statusMsg.text}</span>
            </div>
          )}

          {/* Form Credentials */}
          <form onSubmit={handleTestAndSave} className="space-y-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Supabase Project URL</label>
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://xyzcompany.supabase.co"
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-slate-700 font-semibold">Supabase Anon Key (API Key)</label>
                <span className="text-[11px] text-amber-600 font-medium">請使用 anon (public) Key，勿用 service_role secret key</span>
              </div>
              <input
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR..."
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
              <span className="text-slate-500">連線狀態：
                <span className={`ml-1 font-bold ${config.isConnected ? 'text-emerald-600' : 'text-slate-500'}`}>
                  {config.isConnected ? '已成功連線' : '未連線 (目前使用本地儲存)'}
                </span>
              </span>

              <button
                type="submit"
                disabled={testing}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-xs shadow-sm transition flex items-center space-x-1.5 cursor-pointer"
              >
                {testing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                <span>測試並儲存設定</span>
              </button>
            </div>
          </form>

          {/* Sync Operations */}
          {config.isConnected && (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                <Database className="w-4 h-4 text-emerald-600" />
                <span>資料庫手動同步操作</span>
              </h4>
              <p className="text-slate-600">
                可隨時手動推送本地聯絡人至 Supabase 或從雲端抓取最新資料：
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSyncToSupabase}
                  disabled={syncing}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold shadow-sm flex items-center space-x-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                  <span>推送本地資料至 Supabase</span>
                </button>

                <button
                  type="button"
                  onClick={handleFetchFromSupabase}
                  disabled={syncing}
                  className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg font-semibold flex items-center space-x-1.5 cursor-pointer shadow-sm"
                >
                  <Database className="w-3.5 h-3.5 text-emerald-600" />
                  <span>從 Supabase 下載資料</span>
                </button>
              </div>
            </div>
          )}

          {/* SQL Setup Script snippet */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Supabase 自動建立 Table 之 SQL 指令 (schema.sql)</span>
              </span>
              <button
                type="button"
                onClick={handleCopySql}
                className="px-3 py-1 bg-white hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200 flex items-center space-x-1 cursor-pointer shadow-sm"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? '已複製！' : '複製 SQL'}</span>
              </button>
            </div>
            <p className="text-slate-500">
              若您的 Supabase 專案尚未建立 `contacts` 資料表，請複製以下 SQL 至 Supabase Dashboard -&gt; SQL Editor 執行：
            </p>
            <pre className="p-3 bg-slate-900 rounded-xl text-[11px] font-mono text-emerald-400 overflow-x-auto border border-slate-800 max-h-40">
              {SUPABASE_SQL_SCHEMA}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
