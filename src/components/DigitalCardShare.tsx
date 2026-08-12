import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import {
  Share2,
  Download,
  Copy,
  Check,
  Edit,
  Sparkles,
  QrCode as QrIcon,
  Phone,
  Mail,
  Building,
  Globe,
  MapPin,
  ExternalLink,
  Save,
} from 'lucide-react';
import { PersonalCard } from '../types';
import { downloadVCard, generateVCard } from '../lib/vcard';

interface DigitalCardShareProps {
  personalCard: PersonalCard;
  onSavePersonalCard: (card: PersonalCard) => void;
}

export const DigitalCardShare: React.FC<DigitalCardShareProps> = ({
  personalCard,
  onSavePersonalCard,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [cardData, setCardData] = useState<PersonalCard>(personalCard);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [activeSide, setActiveSide] = useState<'front' | 'back'>('front');

  useEffect(() => {
    setCardData(personalCard);
  }, [personalCard]);

  // Generate QR code for vCard content
  useEffect(() => {
    const vCardText = generateVCard(cardData);
    QRCode.toDataURL(vCardText, { margin: 1, width: 260, color: { dark: '#0f172a', light: '#ffffff' } })
      .then((url) => setQrCodeDataUrl(url))
      .catch((err) => console.error('QR code error:', err));
  }, [cardData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCardData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSavePersonalCard(cardData);
    setIsEditing(false);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 text-slate-800">
      {/* Top Banner */}
      <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>個人專屬電子名片與 QR Code</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">打造你的數位個人名片</h2>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            他人出示手機掃描 QR Code 即可直接將你的姓名電話存入手機通訊錄
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition cursor-pointer"
            >
              <Edit className="w-4 h-4" />
              <span>編輯個人名片</span>
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(false)}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200"
            >
              取消編輯
            </button>
          )}

          <button
            onClick={() => downloadVCard(cardData, `${cardData.name || 'my'}_digital_card.vcf`)}
            className="flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>匯出 vCard (.vcf)</span>
          </button>
        </div>
      </div>

      {/* Main Container: Preview Card + Editor or QR Code */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left Side: Visual Digital Business Card Preview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">名片即時預覽：</h3>
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
              <button
                onClick={() => setActiveSide('front')}
                className={`px-3 py-1 rounded-lg font-semibold transition ${
                  activeSide === 'front' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                正面
              </button>
              <button
                onClick={() => setActiveSide('back')}
                className={`px-3 py-1 rounded-lg font-semibold transition ${
                  activeSide === 'back' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                背面 (QR Code)
              </button>
            </div>
          </div>

          {/* Interactive Card Canvas */}
          {activeSide === 'front' ? (
            <div className="relative w-full aspect-[1.75/1] rounded-2xl bg-slate-900 border-2 border-slate-800 shadow-xl p-6 sm:p-8 flex flex-col justify-between overflow-hidden group text-white">
              {/* Decorative Background Accents */}
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-blue-500/20 rounded-full blur-2xl pointer-events-none" />

              {/* Card Front Top Header */}
              <div className="relative z-10 flex items-start justify-between">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                    {cardData.name || '姓名'}
                  </h3>
                  <p className="text-xs sm:text-sm font-semibold text-indigo-400 uppercase tracking-wider mt-0.5">
                    {cardData.title || '職稱'}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center font-black text-white text-lg">
                  {cardData.company ? cardData.company.slice(0, 1) : 'C'}
                </div>
              </div>

              {/* Company */}
              <div className="relative z-10 my-auto py-2">
                <p className="text-sm sm:text-base font-bold text-slate-200 tracking-wide">
                  {cardData.company || '公司名稱'}
                </p>
              </div>

              {/* Card Front Bottom Details */}
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] sm:text-xs text-slate-300 pt-3 border-t border-slate-800/80">
                <div className="flex items-center space-x-1.5 truncate">
                  <Phone className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  <span className="truncate">{cardData.phone || '電話未填'}</span>
                </div>
                <div className="flex items-center space-x-1.5 truncate">
                  <Mail className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span className="truncate">{cardData.email || 'Email未填'}</span>
                </div>
                {cardData.website && (
                  <div className="flex items-center space-x-1.5 truncate">
                    <Globe className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                    <span className="truncate">{cardData.website}</span>
                  </div>
                )}
                {cardData.address && (
                  <div className="flex items-center space-x-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                    <span className="truncate">{cardData.address}</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Card Back: Large QR Code */
            <div className="relative w-full aspect-[1.75/1] rounded-2xl bg-white border-2 border-slate-200 shadow-md p-6 flex flex-col items-center justify-center text-center space-y-3">
              {qrCodeDataUrl ? (
                <img
                  src={qrCodeDataUrl}
                  alt="Personal vCard QR Code"
                  className="w-36 h-36 bg-white p-2 rounded-xl shadow-sm border border-slate-200"
                />
              ) : (
                <div className="w-36 h-36 bg-slate-100 animate-pulse rounded-xl" />
              )}
              <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">掃描 QR Code 即可儲存我的名片到手機通訊錄</p>
            </div>
          )}

          {/* Quick Action Bar under card */}
          <div className="flex items-center justify-center space-x-4 pt-2">
            <button
              onClick={handleCopyLink}
              className="flex items-center space-x-1.5 px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold border border-slate-200 shadow-sm transition"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? '已複製連結！' : '複製電子名片連結'}</span>
            </button>
          </div>
        </div>

        {/* Right Side: Editor or QR Code Display */}
        <div>
          {isEditing ? (
            <form onSubmit={handleSave} className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4 text-xs text-slate-800">
              <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center space-x-2">
                <Edit className="w-4 h-4 text-indigo-600" />
                <span>編輯個人名片資訊</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">姓名</label>
                  <input
                    type="text"
                    name="name"
                    value={cardData.name}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">職稱</label>
                  <input
                    type="text"
                    name="title"
                    value={cardData.title}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">公司名稱</label>
                  <input
                    type="text"
                    name="company"
                    value={cardData.company}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">電話 / 手機</label>
                  <input
                    type="text"
                    name="phone"
                    value={cardData.phone}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={cardData.email}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">網站</label>
                  <input
                    type="text"
                    name="website"
                    value={cardData.website}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">公司地址</label>
                  <input
                    type="text"
                    name="address"
                    value={cardData.address}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">簡介與備註</label>
                  <textarea
                    name="notes"
                    rows={3}
                    value={cardData.notes}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs shadow-sm flex items-center space-x-1 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>儲存變更</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col items-center justify-center text-center space-y-4 text-slate-800">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
                <QrIcon className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">我的名片 vCard QR Code</h3>
                <p className="text-xs text-slate-500 mt-1">出示給對方掃描，即可一鍵新增至手機通訊錄</p>
              </div>

              {qrCodeDataUrl && (
                <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-200 my-2">
                  <img src={qrCodeDataUrl} alt="vCard QR Code" className="w-48 h-48" />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <a
                  href={qrCodeDataUrl}
                  download={`${cardData.name || 'my'}_card_qrcode.png`}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200 flex items-center space-x-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>下載 QR Code 圖片</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
