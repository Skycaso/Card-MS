import React, { useState } from 'react';
import { X, Check, Building, Mail, Phone, MapPin, Globe, User, Tag, FileText } from 'lucide-react';
import { Contact } from '../types';

interface ContactFormModalProps {
  initialContact?: Contact | null;
  onSave: (contact: Contact) => void;
  onCancel: () => void;
}

export const ContactFormModal: React.FC<ContactFormModalProps> = ({
  initialContact,
  onSave,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    name: initialContact?.name || '',
    company: initialContact?.company || '',
    title: initialContact?.title || '',
    phone: initialContact?.phone || '',
    email: initialContact?.email || '',
    address: initialContact?.address || '',
    website: initialContact?.website || '',
    notes: initialContact?.notes || '',
    industry: initialContact?.industry || '科技業',
    region: initialContact?.region || '台北市',
  });

  const [tags, setTags] = useState<string[]>(initialContact?.tags || ['客戶']);
  const [newTagInput, setNewTagInput] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddTag = () => {
    if (newTagInput.trim() && !tags.includes(newTagInput.trim())) {
      setTags([...tags, newTagInput.trim()]);
      setNewTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date().toISOString().slice(0, 10);
    const nowTime = new Date().toLocaleString('sv').slice(0, 16);

    const contactToSave: Contact = {
      id: initialContact?.id || `c-${Date.now()}`,
      name: formData.name.trim() || '無名氏',
      company: formData.company.trim(),
      title: formData.title.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      address: formData.address.trim(),
      website: formData.website.trim(),
      notes: formData.notes.trim(),
      tags,
      industry: formData.industry,
      region: formData.region,
      isFavorite: initialContact?.isFavorite || false,
      cardImageUrl: initialContact?.cardImageUrl || '',
      createdDate: initialContact?.createdDate || nowTime,
      lastContactDate: initialContact?.lastContactDate || today,
      contactLogs: initialContact?.contactLogs || [
        { id: `log-${Date.now()}`, date: nowTime, note: '建立聯絡人資料', type: 'note' },
      ],
    };

    onSave(contactToSave);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden my-8 text-slate-800">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-white">
          <h3 className="text-lg font-bold text-slate-900">
            {initialContact ? '編輯聯絡人資料' : '新增名片聯絡人'}
          </h3>
          <button onClick={onCancel} className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">姓名 *</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="例如：張家瑋"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">公司名稱</label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="例如：極光智聯科技 Corp."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">職稱</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="例如：技術總監 CTO"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">電話 / 手機</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="例如：0922-111-222"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="例如：david@aurora-ai.com"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">網站</label>
              <input
                type="text"
                name="website"
                value={formData.website}
                onChange={handleChange}
                placeholder="例如：https://aurora-ai.com"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">產業分類</label>
              <select
                name="industry"
                value={formData.industry}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              >
                <option value="科技業">科技業</option>
                <option value="金融業">金融業</option>
                <option value="製造業">製造業</option>
                <option value="服務業">服務業</option>
                <option value="生醫業">生醫業</option>
                <option value="教育/研究">教育/研究</option>
                <option value="其他">其他</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">地區分類</label>
              <select
                name="region"
                value={formData.region}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              >
                <option value="台北市">台北市</option>
                <option value="新北市">新北市</option>
                <option value="新竹市">新竹市</option>
                <option value="台中市">台中市</option>
                <option value="高雄市">高雄市</option>
                <option value="其他縣市">其他縣市</option>
                <option value="國外">國外</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-700 font-semibold mb-1">公司地址</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="例如：新竹市東區展業一路1號"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-700 font-semibold mb-1">標籤</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center space-x-1 px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md text-xs font-semibold"
                  >
                    <span>{t}</span>
                    <button type="button" onClick={() => handleRemoveTag(t)} className="hover:text-rose-600 ml-1 cursor-pointer">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  placeholder="輸入標籤..."
                  className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200 cursor-pointer"
                >
                  新增
                </button>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-700 font-semibold mb-1">備註</label>
              <textarea
                name="notes"
                rows={3}
                value={formData.notes}
                onChange={handleChange}
                placeholder="相識場景或溝通筆記..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs border border-slate-200 cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs shadow-sm flex items-center space-x-1 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>儲存</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
