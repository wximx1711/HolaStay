import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import {
  Search,
  MapPin,
  Banknote,
  Home,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export const HolaSearchHero: React.FC = () => {
  const navigate = useNavigate();
  const { updateFilter } = useApp();

  const [keyword, setKeyword] = useState('');
  const [area, setArea] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [roomType, setRoomType] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let min = 0;
    let max = 5000000;

    if (priceRange === 'under-2') {
      min = 0;
      max = 2000000;
    } else if (priceRange === '2-2.5') {
      min = 2000000;
      max = 2500000;
    } else if (priceRange === '2.5-3') {
      min = 2500000;
      max = 3000000;
    } else if (priceRange === 'above-3') {
      min = 3000000;
      max = 5000000;
    }

    updateFilter({
      keyword,
      area,
      roomType,
      minPrice: min,
      maxPrice: max,
    });

    navigate('/rooms');
  };

  const handleQuickChip = (type: 'distance' | 'balcony' | 'verified' | 'budget') => {
    if (type === 'distance') {
      updateFilter({ maxDistanceKm: 1.0 });
    } else if (type === 'balcony') {
      updateFilter({ selectedAmenities: ['Ban công thoáng gió', 'Ban công phơi đồ đón nắng', 'Ban công view hồ'] });
    } else if (type === 'verified') {
      updateFilter({ onlyVerified: true });
    } else if (type === 'budget') {
      updateFilter({ maxPrice: 2200000 });
    }
    navigate('/rooms');
  };

  return (
    <div className="w-full bg-[#FFF8EC] rounded-3xl shadow-xl border border-[#ECCB9D] p-4 sm:p-6 transition-all">
      <form onSubmit={handleSearchSubmit}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Keyword Input */}
          <div className="p-3 bg-[#FAF0E1]/80 rounded-2xl border border-[#ECCB9D]/80 focus-within:border-[#963C08] focus-within:bg-[#FFF8EC] transition-all">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#963C08] block mb-1 flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-[#963C08]" />
              <span>Từ khóa / Tòa nhà</span>
            </label>
            <input
              type="text"
              placeholder="VD: View hồ, F-House, Xóm Chùa..."
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
              className="w-full text-xs sm:text-sm font-semibold text-[#382619] bg-transparent focus:outline-none placeholder-[#BEAC99]"
            />
          </div>

          {/* Location Area Select */}
          <div className="p-3 bg-[#FAF0E1]/80 rounded-2xl border border-[#ECCB9D]/80 focus-within:border-[#963C08] focus-within:bg-[#FFF8EC] transition-all">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#963C08] block mb-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#963C08]" />
              <span>Khu vực Hòa Lạc</span>
            </label>
            <select
              value={area}
              onChange={e => setArea(e.target.value)}
              className="w-full text-xs sm:text-sm font-semibold text-[#382619] bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="">Tất cả các xã quanh FPT</option>
              <option value="Tân Xã">Tân Xã (Gần nhất, 0.5 - 1.5km)</option>
              <option value="Thạch Hòa">Thạch Hòa & Bắc Phú Cát (0.9 - 2.0km)</option>
              <option value="Bình Yên">Bình Yên & TĐC Bình Yên (1.8 - 3.0km)</option>
              <option value="Hạ Bằng">Hạ Bằng (2.5 - 3.8km)</option>
              <option value="Phú Cát">Phú Cát (3.0 - 4.0km)</option>
            </select>
          </div>

          {/* Price Range */}
          <div className="p-3 bg-[#FAF0E1]/80 rounded-2xl border border-[#ECCB9D]/80 focus-within:border-[#963C08] focus-within:bg-[#FFF8EC] transition-all">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#963C08] block mb-1 flex items-center gap-1.5">
              <Banknote className="w-3.5 h-3.5 text-[#963C08]" />
              <span>Mức ngân sách</span>
            </label>
            <select
              value={priceRange}
              onChange={e => setPriceRange(e.target.value)}
              className="w-full text-xs sm:text-sm font-semibold text-[#382619] bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="">Tất cả mức giá</option>
              <option value="under-2">Dưới 2.0 triệu / tháng</option>
              <option value="2-2.5">2.0 - 2.5 triệu / tháng</option>
              <option value="2.5-3">2.5 - 3.0 triệu / tháng</option>
              <option value="above-3">Trên 3.0 triệu (Studio / Căn hộ)</option>
            </select>
          </div>

          {/* Room Type */}
          <div className="p-3 bg-[#FAF0E1]/80 rounded-2xl border border-[#ECCB9D]/80 focus-within:border-[#963C08] focus-within:bg-[#FFF8EC] transition-all">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#963C08] block mb-1 flex items-center gap-1.5">
              <Home className="w-3.5 h-3.5 text-[#963C08]" />
              <span>Loại phòng</span>
            </label>
            <select
              value={roomType}
              onChange={e => setRoomType(e.target.value)}
              className="w-full text-xs sm:text-sm font-semibold text-[#382619] bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="">Tất cả kiểu phòng</option>
              <option value="studio">Studio đầy đủ tiện nghi</option>
              <option value="khep_kin">Phòng khép kín cơ bản</option>
              <option value="gac_xep">Phòng có gác xép</option>
              <option value="can_ho_mini">Căn hộ mini / CCMN</option>
            </select>
          </div>
        </div>

        {/* CTA Bar */}
        <div className="mt-4 pt-3 border-t border-[#ECCB9D]/60 flex flex-wrap items-center justify-between gap-3">
          {/* Quick Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[#8C7765] font-semibold mr-1 text-[11px]">Gợi ý nhanh:</span>
            <button
              type="button"
              onClick={() => handleQuickChip('distance')}
              className="px-2.5 py-1 rounded-full bg-[#FAF0E1] hover:bg-[#F5DDB9] hover:text-[#963C08] text-[#382619] border border-[#ECCB9D]/70 font-semibold transition-colors"
            >
              ⚡ Gần FPT &lt; 1km
            </button>
            <button
              type="button"
              onClick={() => handleQuickChip('balcony')}
              className="px-2.5 py-1 rounded-full bg-[#FAF0E1] hover:bg-[#F5DDB9] hover:text-[#963C08] text-[#382619] border border-[#ECCB9D]/70 font-semibold transition-colors"
            >
              🌿 Có ban công
            </button>
            <button
              type="button"
              onClick={() => handleQuickChip('budget')}
              className="px-2.5 py-1 rounded-full bg-[#FAF0E1] hover:bg-[#F5DDB9] hover:text-[#963C08] text-[#382619] border border-[#ECCB9D]/70 font-semibold transition-colors"
            >
              💰 Dưới 2.2 triệu
            </button>
            <button
              type="button"
              onClick={() => handleQuickChip('verified')}
              className="px-2.5 py-1 rounded-full bg-[#606439]/15 text-[#606439] border border-[#606439]/40 font-bold hover:bg-[#606439]/25 transition-colors flex items-center gap-1"
            >
              <ShieldCheck className="w-3 h-3 text-[#606439]" />
              <span>Đã kiểm tra thực tế</span>
            </button>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#963C08] hover:bg-[#7E3105] text-[#FFF8EC] font-bold text-xs sm:text-sm px-6 py-3 rounded-2xl shadow-md hover:shadow-lg transition-all"
          >
            <span>Khám Phá Phòng Trọ</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
