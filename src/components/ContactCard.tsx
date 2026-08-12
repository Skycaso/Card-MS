import React from 'react';
import { Building, Calendar, Mail, Phone, Star, Tag, Download, MapPin, Globe, ExternalLink, MessageSquare } from 'lucide-react';
import { Contact } from '../types';
import { downloadVCard } from '../lib/vcard';

interface ContactCardProps {
  contact: Contact;
  viewMode: 'grid' | 'list';
  onSelect: (contact: Contact) => void;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onQuickUpdateContactDate: (id: string, e: React.MouseEvent) => void;
}

export const ContactCard: React.FC<ContactCardProps> = ({
  contact,
  viewMode,
  onSelect,
  onToggleFavorite,
  onQuickUpdateContactDate,
}) => {
  const handleVCardDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    downloadVCard(contact);
  };

  if (viewMode === 'list') {
    return (
      <div
        onClick={() => onSelect(contact)}
        className="group flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-slate-900 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 rounded-2xl transition cursor-pointer gap-3 text-slate-100 shadow-sm"
      >
        <div className="flex items-center space-x-3.5 min-w-0 flex-1">
          {/* Contact Avatar / Card Image */}
          {contact.cardImageUrl ? (
            <img
              src={contact.cardImageUrl}
              alt={contact.name}
              className="w-12 h-12 object-cover rounded-xl border border-slate-700 flex-shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-lg text-white shadow-md flex-shrink-0">
              {contact.name.slice(0, 1)}
            </div>
          )}

          {/* Core Info */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-base text-white group-hover:text-blue-300 truncate">
                {contact.name}
              </h3>
              {contact.title && (
                <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/60 truncate">
                  {contact.title}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 flex items-center space-x-1.5 mt-0.5 truncate">
              <Building className="w-3.5 h-3.5 text-slate-500" />
              <span>{contact.company || '未填寫公司'}</span>
            </p>
          </div>
        </div>

        {/* Contact details & tags */}
        <div className="flex items-center space-x-4 text-xs text-slate-300">
          {contact.phone && (
            <a
              href={`tel:${contact.phone}`}
              onClick={(e) => e.stopPropagation()}
              className="hidden lg:flex items-center space-x-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700/80"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span>{contact.phone}</span>
            </a>
          )}

          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              onClick={(e) => e.stopPropagation()}
              className="hidden xl:flex items-center space-x-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700/80"
            >
              <Mail className="w-3.5 h-3.5 text-amber-400" />
              <span>{contact.email}</span>
            </a>
          )}

          {/* Tags */}
          <div className="hidden md:flex flex-wrap gap-1">
            {contact.tags.slice(0, 2).map((t) => (
              <span
                key={t}
                className="px-2 py-0.5 bg-blue-500/10 text-blue-300 border border-blue-500/20 rounded text-[11px]"
              >
                {t}
              </span>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-1.5">
            <button
              onClick={(e) => onQuickUpdateContactDate(contact.id, e)}
              title="更新最後聯絡日期為今天"
              className="p-1.5 text-slate-400 hover:text-emerald-400 rounded-lg hover:bg-slate-800 transition"
            >
              <Calendar className="w-4 h-4" />
            </button>

            <button
              onClick={handleVCardDownload}
              title="下載 vCard 名片檔 (.vcf)"
              className="p-1.5 text-slate-400 hover:text-indigo-400 rounded-lg hover:bg-slate-800 transition"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={(e) => onToggleFavorite(contact.id, e)}
              title={contact.isFavorite ? '取消收藏' : '加入收藏'}
              className="p-1.5 rounded-lg hover:bg-slate-800 transition"
            >
              <Star
                className={`w-4 h-4 ${
                  contact.isFavorite ? 'text-amber-400 fill-amber-400' : 'text-slate-500 hover:text-slate-300'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Grid view
  return (
    <div
      onClick={() => onSelect(contact)}
      className="group relative flex flex-col justify-between p-5 bg-slate-900 hover:bg-slate-800/90 border border-slate-800 hover:border-blue-500/40 rounded-2xl transition shadow-md hover:shadow-xl cursor-pointer text-slate-100"
    >
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center space-x-3 min-w-0">
            {contact.cardImageUrl ? (
              <img
                src={contact.cardImageUrl}
                alt={contact.name}
                className="w-12 h-12 object-cover rounded-xl border border-slate-700 shadow-inner flex-shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-lg text-white shadow-md flex-shrink-0">
                {contact.name.slice(0, 1)}
              </div>
            )}

            <div className="min-w-0">
              <h3 className="font-extrabold text-base text-white group-hover:text-blue-300 truncate transition">
                {contact.name}
              </h3>
              <p className="text-xs text-blue-400 font-medium truncate">{contact.title || '職稱未填'}</p>
            </div>
          </div>

          <button
            onClick={(e) => onToggleFavorite(contact.id, e)}
            className="p-1.5 rounded-lg hover:bg-slate-800 transition"
            title={contact.isFavorite ? '取消收藏' : '加入收藏'}
          >
            <Star
              className={`w-5 h-5 ${
                contact.isFavorite ? 'text-amber-400 fill-amber-400' : 'text-slate-600 hover:text-slate-300'
              }`}
            />
          </button>
        </div>

        {/* Company & Details */}
        <div className="space-y-1.5 text-xs text-slate-300 mb-4">
          <div className="flex items-center space-x-2 text-slate-200 font-semibold truncate">
            <Building className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="truncate">{contact.company || '公司未填'}</span>
          </div>

          {contact.phone && (
            <div className="flex items-center space-x-2 text-slate-400 truncate">
              <Phone className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span className="truncate">{contact.phone}</span>
            </div>
          )}

          {contact.email && (
            <div className="flex items-center space-x-2 text-slate-400 truncate">
              <Mail className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
              <span className="truncate">{contact.email}</span>
            </div>
          )}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {contact.industry && (
            <span className="px-2 py-0.5 bg-purple-500/10 text-purple-300 border border-purple-500/20 rounded-md text-[11px]">
              {contact.industry}
            </span>
          )}
          {contact.region && (
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 rounded-md text-[11px]">
              {contact.region}
            </span>
          )}
          {contact.tags.map((t) => (
            <span
              key={t}
              className="px-2 py-0.5 bg-blue-500/10 text-blue-300 border border-blue-500/20 rounded-md text-[11px]"
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Dates & Action buttons */}
      <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center space-x-1 text-[11px]" title="最後聯絡日期">
          <Calendar className="w-3 h-3 text-slate-500" />
          <span>最後聯絡: {contact.lastContactDate || '未記錄'}</span>
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={handleVCardDownload}
            title="下載 vCard (.vcf)"
            className="p-1.5 text-slate-400 hover:text-indigo-400 rounded-lg hover:bg-slate-800 transition"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
