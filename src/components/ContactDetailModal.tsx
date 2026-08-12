import React, { useState } from 'react';
import {
  X,
  Building,
  Mail,
  Phone,
  MapPin,
  Globe,
  Calendar,
  Download,
  Star,
  Edit,
  Trash2,
  Clock,
  MessageSquare,
  Plus,
  ExternalLink,
  Sparkles,
  Tag,
  Check,
} from 'lucide-react';
import { Contact, ContactLog } from '../types';
import { downloadVCard } from '../lib/vcard';

interface ContactDetailModalProps {
  contact: Contact;
  onClose: () => void;
  onEdit: (contact: Contact) => void;
  onDelete: (id: string) => void;
  onUpdateContact: (updated: Contact) => void;
  onToggleFavorite: (id: string) => void;
}

export const ContactDetailModal: React.FC<ContactDetailModalProps> = ({
  contact,
  onClose,
  onEdit,
  onDelete,
  onUpdateContact,
  onToggleFavorite,
}) => {
  const [newLogNote, setNewLogNote] = useState('');
  const [logType, setLogType] = useState<'call' | 'email' | 'meeting' | 'note'>('call');
  const [showCardZoom, setShowCardZoom] = useState(false);

  const handleUpdateLastContactToday = () => {
    const today = new Date().toISOString().slice(0, 10);
    const nowTime = new Date().toLocaleString('sv').slice(0, 16);

    const autoLog: ContactLog = {
      id: `log-${Date.now()}`,
      date: nowTime,
      note: '更新最後聯絡時間',
      type: 'call',
    };

    const updated: Contact = {
      ...contact,
      lastContactDate: today,
      contactLogs: [autoLog, ...(contact.contactLogs || [])],
    };

    onUpdateContact(updated);
  };

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogNote.trim()) return;

    const today = new Date().toISOString().slice(0, 10);
    const nowTime = new Date().toLocaleString('sv').slice(0, 16);

    const newLog: ContactLog = {
      id: `log-${Date.now()}`,
      date: nowTime,
      note: newLogNote.trim(),
      type: logType,
    };

    const updated: Contact = {
      ...contact,
      lastContactDate: today,
      contactLogs: [newLog, ...(contact.contactLogs || [])],
    };

    onUpdateContact(updated);
    setNewLogNote('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden my-8 text-slate-800">
        {/* Header Bar */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-white">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => onToggleFavorite(contact.id)}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
              title={contact.isFavorite ? '取消收藏' : '加入收藏'}
            >
              <Star
                className={`w-5 h-5 ${
                  contact.isFavorite ? 'text-amber-500 fill-amber-500' : 'text-slate-400'
                }`}
              />
            </button>
            <div>
              <h3 className="text-xl font-bold text-slate-900">{contact.name}</h3>
              <p className="text-xs font-semibold text-indigo-600">{contact.title || '職稱未填'}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onEdit(contact)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition cursor-pointer"
              title="編輯聯絡人"
            >
              <Edit className="w-5 h-5" />
            </button>
            <button
              onClick={() => onDelete(contact.id)}
              className="p-2 text-rose-600 hover:text-rose-700 rounded-lg hover:bg-rose-50 transition cursor-pointer"
              title="刪除聯絡人"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Card Photo & Quick Call Actions */}
          <div className="flex flex-col sm:flex-row items-start gap-5 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            {contact.cardImageUrl ? (
              <div className="relative group cursor-pointer" onClick={() => setShowCardZoom(true)}>
                <img
                  src={contact.cardImageUrl}
                  alt={contact.name}
                  className="w-full sm:w-44 h-28 object-cover rounded-xl border border-slate-200 shadow-sm"
                />
                <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition rounded-xl flex items-center justify-center text-xs font-semibold text-white">
                  點擊放大檢視
                </div>
              </div>
            ) : (
              <div className="w-full sm:w-44 h-28 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center font-bold text-3xl text-white shadow-sm">
                {contact.name.slice(0, 1)}
              </div>
            )}

            <div className="flex-1 space-y-2 text-sm">
              <div className="flex items-center space-x-2 text-slate-900 font-bold text-base">
                <Building className="w-4 h-4 text-slate-500" />
                <span>{contact.company || '公司未填'}</span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2 pt-2">
                {contact.phone && (
                  <a
                    href={`tel:${contact.phone}`}
                    className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>撥打電話</span>
                  </a>
                )}

                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    className="flex items-center space-x-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>寄送 Email</span>
                  </a>
                )}

                <button
                  onClick={() => downloadVCard(contact)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>下載 vCard</span>
                </button>
              </div>
            </div>
          </div>

          {/* Details Table */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-500 font-semibold flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                電話 / 手機
              </span>
              <p className="text-sm font-bold text-slate-900">{contact.phone || '未填寫'}</p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-500 font-semibold flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-amber-600" />
                Email
              </span>
              <p className="text-sm font-bold text-slate-900 truncate">{contact.email || '未填寫'}</p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1 sm:col-span-2">
              <span className="text-slate-500 font-semibold flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-rose-600" />
                公司地址
              </span>
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-slate-900">{contact.address || '未填寫'}</p>
                {contact.address && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-0.5 ml-2 font-semibold"
                  >
                    <span>開啟地圖</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1 sm:col-span-2">
              <span className="text-slate-500 font-semibold flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-indigo-600" />
                網站
              </span>
              <div className="flex items-center justify-between truncate">
                <p className="text-sm font-bold text-slate-900 truncate">{contact.website || '未填寫'}</p>
                {contact.website && (
                  <a
                    href={contact.website.startsWith('http') ? contact.website : `https://${contact.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-0.5 ml-2 flex-shrink-0 font-semibold"
                  >
                    <span>連結網址</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Tags, Industry & Region */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-indigo-600" />
              分類與標籤
            </span>
            <div className="flex flex-wrap gap-2">
              {contact.industry && (
                <span className="px-2.5 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-lg text-xs font-semibold">
                  產業: {contact.industry}
                </span>
              )}
              {contact.region && (
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-semibold">
                  地區: {contact.region}
                </span>
              )}
              {contact.tags.map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-semibold"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Contact Dates & Quick Last Contact Update */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <p className="text-slate-500">
                建立日期：<span className="text-slate-800 font-semibold">{contact.createdDate}</span>
              </p>
              <p className="text-slate-500">
                最後聯絡日期：
                <span className="text-emerald-700 font-bold ml-1">
                  {contact.lastContactDate || '尚未記錄'}
                </span>
              </p>
            </div>

            <button
              onClick={handleUpdateLastContactToday}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm flex items-center space-x-1.5 transition cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>今日已聯絡 (更新日期)</span>
            </button>
          </div>

          {/* Interaction Logs & Notes */}
          <div className="space-y-3 pt-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-indigo-600" />
              <span>聯絡歷程紀錄與備註</span>
            </h4>

            {contact.notes && (
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700">
                <span className="font-semibold text-slate-500 block mb-1">主備註：</span>
                <p className="whitespace-pre-wrap">{contact.notes}</p>
              </div>
            )}

            {/* Add Log Form */}
            <form onSubmit={handleAddLog} className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-center space-x-2">
                <select
                  value={logType}
                  onChange={(e) => setLogType(e.target.value as any)}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="call">📞 電話對談</option>
                  <option value="email">✉️ Email 交流</option>
                  <option value="meeting">🤝 面會/展覽</option>
                  <option value="note">📝 一般備註</option>
                </select>
                <input
                  type="text"
                  value={newLogNote}
                  onChange={(e) => setNewLogNote(e.target.value)}
                  placeholder="新增聯絡紀錄事項..."
                  className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>紀錄</span>
                </button>
              </div>
            </form>

            {/* Log Timeline */}
            <div className="space-y-2">
              {contact.contactLogs && contact.contactLogs.length > 0 ? (
                contact.contactLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-white rounded-xl border border-slate-200 text-xs flex justify-between gap-3 shadow-sm">
                    <span className="text-slate-700 font-medium">{log.note}</span>
                    <span className="text-slate-400 text-[11px] flex-shrink-0">{log.date}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 text-center py-2">尚無詳細歷史紀錄</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Card Image Zoom Modal */}
      {showCardZoom && contact.cardImageUrl && (
        <div
          onClick={() => setShowCardZoom(false)}
          className="fixed inset-0 z-60 bg-black/90 flex items-center justify-center p-4 cursor-pointer"
        >
          <img
            src={contact.cardImageUrl}
            alt="Business Card Large"
            className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl border border-slate-700"
          />
        </div>
      )}
    </div>
  );
};
