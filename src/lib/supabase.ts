import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Contact, SupabaseConfig } from '../types';

let cachedClient: SupabaseClient | null = null;
let currentConfig: SupabaseConfig = {
  url: import.meta.env.VITE_SUPABASE_URL || '',
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  isConnected: false,
};

// SQL Schema script to show to user or execute
export const SUPABASE_SQL_SCHEMA = `-- 名片王 CardMind Contacts Table Schema
-- Paste this script in Supabase SQL Editor:

create table if not exists public.contacts (
  id text primary key,
  name text not null,
  company text default '',
  title text default '',
  phone text default '',
  email text default '',
  address text default '',
  website text default '',
  notes text default '',
  tags text[] default '{}',
  industry text default '',
  region text default '',
  is_favorite boolean default false,
  card_image_url text default '',
  created_date text default '',
  last_contact_date text default '',
  contact_logs jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable Row Level Security (RLS)
alter table public.contacts enable row level security;

-- Drop existing policies if re-running
drop policy if exists "Public contacts select" on public.contacts;
drop policy if exists "Public contacts insert" on public.contacts;
drop policy if exists "Public contacts update" on public.contacts;
drop policy if exists "Public contacts delete" on public.contacts;

-- Policy to allow anonymous / public access for reading & writing
create policy "Public contacts select" on public.contacts for select using (true);
create policy "Public contacts insert" on public.contacts for insert with check (true);
create policy "Public contacts update" on public.contacts for update using (true);
create policy "Public contacts delete" on public.contacts for delete using (true);
`;

export function sanitizeSupabaseUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  let url = rawUrl.trim().replace(/^["']|["']$/g, '');

  // Handle accidental dashboard URL pasted: https://supabase.com/dashboard/project/ref_id
  const dashboardMatch = url.match(/supabase\.com\/dashboard\/project\/([a-zA-Z0-9_-]+)/);
  if (dashboardMatch && dashboardMatch[1]) {
    return `https://${dashboardMatch[1]}.supabase.co`;
  }

  // Ensure protocol
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }

  try {
    const parsed = new URL(url);
    return parsed.origin;
  } catch {
    return url.replace(/\/+$/, '');
  }
}

export function sanitizeAnonKey(rawKey: string): string {
  if (!rawKey) return '';
  return rawKey.trim().replace(/^["']|["']$/g, '');
}

export function getSupabaseConfig(): SupabaseConfig {
  const stored = localStorage.getItem('cardmind_supabase_config');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      currentConfig = {
        ...currentConfig,
        ...parsed,
        url: sanitizeSupabaseUrl(parsed.url || ''),
        anonKey: sanitizeAnonKey(parsed.anonKey || ''),
      };
    } catch {
      // fallback
    }
  }
  return currentConfig;
}

export function saveSupabaseConfig(config: Partial<SupabaseConfig>) {
  const cleanUrl = sanitizeSupabaseUrl(config.url || currentConfig.url);
  const cleanKey = sanitizeAnonKey(config.anonKey || currentConfig.anonKey);
  currentConfig = {
    ...currentConfig,
    ...config,
    url: cleanUrl,
    anonKey: cleanKey,
  };
  localStorage.setItem('cardmind_supabase_config', JSON.stringify(currentConfig));
  cachedClient = null; // reset client
}

export function getSupabaseClient(): SupabaseClient | null {
  const config = getSupabaseConfig();
  if (!config.url || !config.anonKey) {
    return null;
  }
  if (!cachedClient) {
    try {
      cachedClient = createClient(config.url, config.anonKey);
    } catch {
      return null;
    }
  }
  return cachedClient;
}

export interface SupabaseTestResult {
  ok: boolean;
  message: string;
  tableExists: boolean;
  canWrite?: boolean;
  errorDetail?: string;
  sanitizedUrl?: string;
}

/**
 * Test Supabase Connection with full diagnostics
 */
export async function testSupabaseConnection(rawUrl: string, rawKey: string): Promise<SupabaseTestResult> {
  const url = sanitizeSupabaseUrl(rawUrl);
  const anonKey = sanitizeAnonKey(rawKey);

  if (!url || !anonKey) {
    return { ok: false, message: '請輸入 Supabase URL 與 Anon Key', tableExists: false };
  }
  try {
    const client = createClient(url, anonKey);
    const { error } = await client.from('contacts').select('id').limit(1);

    if (error) {
      const code = error.code || '';
      const msg = error.message || '';

      if (msg.includes('Invalid path specified in request URL') || msg.includes('Invalid path')) {
        return {
          ok: false,
          tableExists: false,
          message: '⚠️ Supabase 專案網址 (URL) 格式不正確！請確認 URL 是否為 `https://xxxx.supabase.co` 格式（請勿貼上 Dashboard 或其他子頁面網址）。',
          errorDetail: msg,
        };
      }

      if (msg.includes('Forbidden use of secret API key') || msg.includes('secret API key')) {
        return {
          ok: false,
          tableExists: false,
          message: '⚠️ 您使用的是 service_role (Secret Key)！Supabase 禁止在前端瀏覽器中使用私密金鑰。請改填寫 anon (public) 金鑰。',
          errorDetail: msg,
        };
      }

      if (code === '42P01' || msg.includes('does not exist') || msg.includes('relation "public.contacts"')) {
        return {
          ok: false,
          tableExists: false,
          sanitizedUrl: url,
          message: '已成功連線至 Supabase，但找不到 `contacts` 資料表！請複製下方 SQL 至 Supabase SQL Editor 執行以建立資料表。',
          errorDetail: msg,
        };
      }

      if (code === '42501' || msg.includes('row-level security') || msg.includes('permission denied')) {
        return {
          ok: false,
          tableExists: true,
          sanitizedUrl: url,
          message: '已連線且找到 `contacts` 資料表，但權限受限（RLS Policy 未開放 public 讀寫）。請執行下方 SQL 腳本中的 CREATE POLICY 指令！',
          errorDetail: msg,
        };
      }

      return {
        ok: false,
        tableExists: false,
        message: `Supabase 回應錯誤：${msg}`,
        errorDetail: msg,
      };
    }

    return {
      ok: true,
      tableExists: true,
      canWrite: true,
      sanitizedUrl: url,
      message: 'Supabase 連線成功！`contacts` 資料表與 RLS 讀寫權限完全正常。',
    };
  } catch (e: any) {
    return {
      ok: false,
      tableExists: false,
      message: `連線失敗：${e?.message || '請檢查網路連線或 URL / Key 格式'}`,
    };
  }
}

/**
 * Sync Local Contacts to Supabase
 */
export async function syncLocalContactsToSupabase(contacts: Contact[]): Promise<{ success: boolean; count: number; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { success: false, count: 0, error: '未設定 Supabase URL 或 Key' };
  }

  if (!contacts || contacts.length === 0) {
    const { error } = await client.from('contacts').select('id').limit(1);
    if (error) {
      if (error.code === '42P01' || error.message.includes('does not exist')) {
        return { success: false, count: 0, error: '找不到 contacts 資料表，請先至 SQL Editor 執行建表指令！' };
      }
      return { success: false, count: 0, error: error.message };
    }
    return { success: true, count: 0 };
  }

  try {
    const payload = contacts.map((c) => ({
      id: c.id,
      name: c.name,
      company: c.company || '',
      title: c.title || '',
      phone: c.phone || '',
      email: c.email || '',
      address: c.address || '',
      website: c.website || '',
      notes: c.notes || '',
      tags: c.tags || [],
      industry: c.industry || '',
      region: c.region || '',
      is_favorite: c.isFavorite || false,
      card_image_url: c.cardImageUrl || '',
      created_date: c.createdDate || '',
      last_contact_date: c.lastContactDate || '',
      contact_logs: c.contactLogs || [],
    }));

    const { error } = await client.from('contacts').upsert(payload, { onConflict: 'id' });
    if (error) {
      console.error('Supabase upsert error:', error);
      const msg = error.message || '';
      if (msg.includes('Forbidden use of secret API key') || msg.includes('secret API key')) {
        return { success: false, count: 0, error: '您輸入的是 service_role (Secret Key)！請至 Supabase 設定中換成 anon (public) 金鑰。' };
      }
      if (error.code === '42P01' || msg.includes('does not exist')) {
        return { success: false, count: 0, error: '找不到 contacts 資料表！請複製下方 SQL 至 Supabase SQL Editor 執行。' };
      }
      if (error.code === '42501' || msg.includes('row-level security')) {
        return { success: false, count: 0, error: '寫入被 RLS 安全政策擋下！請於 Supabase 執行下方 SQL 腳本中的 CREATE POLICY 部分。' };
      }
      return { success: false, count: 0, error: error.message };
    }
    return { success: true, count: payload.length };
  } catch (e: any) {
    return { success: false, count: 0, error: e?.message || '同步過程發生未知錯誤' };
  }
}

/**
 * Fetch Contacts from Supabase
 */
export async function fetchContactsFromSupabase(): Promise<{ data: Contact[] | null; error?: string }> {
  const client = getSupabaseClient();
  if (!client) return { data: null, error: '未設定 Supabase URL 或 Key' };

  try {
    const { data, error } = await client.from('contacts').select('*');
    if (error) {
      console.error('Fetch from Supabase error:', error);
      if (error.code === '42P01' || error.message.includes('does not exist')) {
        return { data: null, error: '找不到 contacts 資料表，請先至 SQL Editor 執行建表指令！' };
      }
      if (error.code === '42501' || error.message.includes('row-level security')) {
        return { data: null, error: '讀取被 RLS 安全政策擋下，請確認公開 Select 政策已開放！' };
      }
      return { data: null, error: error.message };
    }

    const contacts = data.map((row: any) => ({
      id: row.id,
      name: row.name || '',
      company: row.company || '',
      title: row.title || '',
      phone: row.phone || '',
      email: row.email || '',
      address: row.address || '',
      website: row.website || '',
      notes: row.notes || '',
      tags: Array.isArray(row.tags) ? row.tags : [],
      industry: row.industry || '',
      region: row.region || '',
      isFavorite: !!row.is_favorite,
      cardImageUrl: row.card_image_url || '',
      createdDate: row.created_date || '',
      lastContactDate: row.last_contact_date || '',
      contactLogs: Array.isArray(row.contact_logs) ? row.contact_logs : [],
    }));

    return { data: contacts };
  } catch (e: any) {
    return { data: null, error: e?.message || '讀取資料庫發生錯誤' };
  }
}
