import React, { useState } from 'react';
import { X, FileSpreadsheet, Download, Upload, Check, AlertCircle } from 'lucide-react';
import { Contact } from '../types';
import { exportContactsToExcel } from '../lib/excel';

interface ExportImportModalProps {
  allContacts: Contact[];
  filteredContacts: Contact[];
  onClose: () => void;
}

export const ExportImportModal: React.FC<ExportImportModalProps> = ({
  allContacts,
  filteredContacts,
  onClose,
}) => {
  const [downloading, setDownloading] = useState(false);

  const handleExportAll = async () => {
    setDownloading(true);
    await exportContactsToExcel(allContacts, `名片王_全部聯絡人_${new Date().toISOString().slice(0, 10)}.xlsx`);
    setDownloading(false);
  };

  const handleExportFiltered = async () => {
    setDownloading(true);
    await exportContactsToExcel(
      filteredContacts,
      `名片王_篩選聯絡人_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
    setDownloading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden my-8 text-slate-800">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-white">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Excel 試算表 (.xlsx) 匯出與管理</h3>
              <p className="text-xs text-slate-500 font-medium">將名片聯絡人備份下載為標準 Excel 檔案</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 text-xs">
          {/* Download Full Database */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm">下載全庫資料 (.xlsx)</h4>
            <p className="text-slate-600">
              包含完整姓名、公司、電話、Email、地址、網站、標籤、產業分類與最後聯絡紀錄。
            </p>
            <button
              onClick={handleExportAll}
              disabled={downloading}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow-sm flex items-center justify-center space-x-2 transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>匯出全部名片 ({allContacts.length} 筆)</span>
            </button>
          </div>

          {/* Download Filtered Results */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm">僅匯出當前篩選結果 (.xlsx)</h4>
            <p className="text-slate-600">
              根據搜尋關鍵字或特定標籤/產業/地區篩選後的資料。
            </p>
            <button
              onClick={handleExportFiltered}
              disabled={downloading || filteredContacts.length === 0}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-sm flex items-center justify-center space-x-2 transition cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>匯出當前篩選名片 ({filteredContacts.length} 筆)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
