import React from 'react';
import { Search, Star, Filter, Tag, Building, Globe, Grid, List, ArrowUpDown, X } from 'lucide-react';
import { ContactFilter } from '../types';

interface CategoryFilterProps {
  filter: ContactFilter;
  setFilter: React.Dispatch<React.SetStateAction<ContactFilter>>;
  allTags: string[];
  allCompanies: string[];
  allIndustries: string[];
  allRegions: string[];
  viewMode: 'grid' | 'list';
  setViewMode: (mode: 'grid' | 'list') => void;
  totalFilteredCount: number;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  filter,
  setFilter,
  allTags,
  allCompanies,
  allIndustries,
  allRegions,
  viewMode,
  setViewMode,
  totalFilteredCount,
}) => {
  const handleResetFilters = () => {
    setFilter({
      searchQuery: '',
      selectedTag: '',
      selectedIndustry: '',
      selectedRegion: '',
      selectedCompany: '',
      onlyFavorites: false,
      sortBy: 'createdDateDesc',
    });
  };

  const hasActiveFilters =
    filter.searchQuery ||
    filter.selectedTag ||
    filter.selectedIndustry ||
    filter.selectedRegion ||
    filter.selectedCompany ||
    filter.onlyFavorites;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg mb-6 space-y-4 text-slate-100">
      {/* Search Input Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filter.searchQuery}
            onChange={(e) => setFilter((prev) => ({ ...prev, searchQuery: e.target.value }))}
            placeholder="搜尋姓名 / 公司 / 電話 / Email / 職稱..."
            className="w-full pl-10 pr-10 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition"
          />
          {filter.searchQuery && (
            <button
              onClick={() => setFilter((prev) => ({ ...prev, searchQuery: '' }))}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Favorite toggle & View Mode Toggle */}
        <div className="flex items-center space-x-2 w-full sm:w-auto justify-between sm:justify-end">
          <button
            onClick={() => setFilter((prev) => ({ ...prev, onlyFavorites: !prev.onlyFavorites }))}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              filter.onlyFavorites
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <Star className={`w-4 h-4 ${filter.onlyFavorites ? 'text-amber-400 fill-amber-400' : ''}`} />
            <span>僅顯示收藏</span>
          </button>

          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="網格圖牌模式"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="清單一覽模式"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Categorization & Sorting Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-800/80 text-xs">
        {/* Company Dropdown */}
        <div>
          <select
            value={filter.selectedCompany}
            onChange={(e) => setFilter((prev) => ({ ...prev, selectedCompany: e.target.value }))}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="">所有公司 ({allCompanies.length})</option>
            {allCompanies.map((comp) => (
              <option key={comp} value={comp}>
                {comp}
              </option>
            ))}
          </select>
        </div>

        {/* Industry Dropdown */}
        <div>
          <select
            value={filter.selectedIndustry}
            onChange={(e) => setFilter((prev) => ({ ...prev, selectedIndustry: e.target.value }))}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="">所有產業</option>
            {allIndustries.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>
        </div>

        {/* Region Dropdown */}
        <div>
          <select
            value={filter.selectedRegion}
            onChange={(e) => setFilter((prev) => ({ ...prev, selectedRegion: e.target.value }))}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="">所有地區</option>
            {allRegions.map((reg) => (
              <option key={reg} value={reg}>
                {reg}
              </option>
            ))}
          </select>
        </div>

        {/* Sort Dropdown */}
        <div>
          <select
            value={filter.sortBy}
            onChange={(e) => setFilter((prev) => ({ ...prev, sortBy: e.target.value as any }))}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="createdDateDesc">建立時間 (新到舊)</option>
            <option value="createdDateAsc">建立時間 (舊到新)</option>
            <option value="lastContactDesc">最後聯絡日期 (最近)</option>
            <option value="nameAsc">姓名 (A-Z)</option>
            <option value="companyAsc">公司名稱 (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Tag Filter Pills */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs text-slate-400 font-semibold mr-1 flex items-center space-x-1">
            <Tag className="w-3 h-3 text-blue-400" />
            <span>熱門標籤:</span>
          </span>

          <button
            onClick={() => setFilter((prev) => ({ ...prev, selectedTag: '' }))}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
              filter.selectedTag === ''
                ? 'bg-blue-600 text-white'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            全部
          </button>

          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setFilter((prev) => ({ ...prev, selectedTag: tag === filter.selectedTag ? '' : tag }))}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                filter.selectedTag === tag
                  ? 'bg-blue-600 text-white font-bold'
                  : 'bg-slate-950 text-slate-300 border border-slate-800 hover:bg-slate-800'
              }`}
            >
              #{tag}
            </button>
          ))}

          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="ml-auto text-xs text-rose-400 hover:underline flex items-center space-x-1"
            >
              <X className="w-3 h-3" />
              <span>清除全部篩選</span>
            </button>
          )}
        </div>
      )}

      {/* Result Count Indicator */}
      <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
        <span>已找到 {totalFilteredCount} 筆聯絡人資料</span>
      </div>
    </div>
  );
};
