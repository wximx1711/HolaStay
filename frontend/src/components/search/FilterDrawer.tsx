import React from 'react';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency, formatShortPrice } from '../../utils/formatters';
import {
  RotateCcw,
  SlidersHorizontal,
  MapPin,
  Banknote,
  Home,
  Users,
  ShieldCheck,
  Check,
  GraduationCap,
} from 'lucide-react';

interface FilterDrawerProps {
  onCloseMobile?: () => void;
}

const COMMON_AMENITIES = [
  'Điều hòa Inverter',
  'Bình nóng lạnh',
  'Tủ lạnh',
  'Máy giặt riêng',
  'Ban công thoáng gió',
  'Thang máy',
  'Khóa vân tay',
  'Giờ giấc tự do',
  'Bếp riêng nấu ăn',
  'Camera an ninh',
];

export const FilterDrawer: React.FC<FilterDrawerProps> = ({ onCloseMobile }) => {
  const { filter, updateFilter, resetFilter } = useApp();

  const handleAmenityToggle = (amenity: string) => {
    const current = filter.selectedAmenities;
    if (current.includes(amenity)) {
      updateFilter({ selectedAmenities: current.filter(a => a !== amenity) });
    } else {
      updateFilter({ selectedAmenities: [...current, amenity] });
    }
  };

  return (
    <div className="bg-[#FFF8EC] rounded-2xl border border-[#ECCB9D] p-5 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#ECCB9D]/60">
        <div className="flex items-center gap-2 text-[#963C08] font-bold text-sm">
          <SlidersHorizontal className="w-4 h-4 text-[#963C08]" />
          <span>Bộ Lọc Tìm Kiếm</span>
        </div>
        <button
          onClick={resetFilter}
          className="text-xs text-[#8C7765] hover:text-[#963C08] font-semibold flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Đặt lại</span>
        </button>
      </div>

      {/* 0. Trường Đại Học Mục Tiêu */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-[#963C08] flex items-center gap-1.5">
          <GraduationCap className="w-3.5 h-3.5 text-[#963C08]" />
          <span>Bạn học trường nào?</span>
        </label>
        <div className="grid grid-cols-3 gap-1">
          {[
            { id: 'all', label: 'Tất cả' },
            { id: 'fpt', label: 'ĐH FPT' },
            { id: 'vnu', label: 'ĐHQG (VNU)' },
          ].map(c => {
            const isSelected = (filter.campusTarget || 'all') === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => updateFilter({ campusTarget: c.id as 'all' | 'fpt' | 'vnu' })}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold text-center transition-all border ${
                  isSelected
                    ? 'bg-[#963C08] text-[#FFF8EC] border-[#963C08] shadow-xs'
                    : 'bg-[#FAF0E1] hover:bg-[#F5DDB9] border-[#ECCB9D]/80 text-[#382619]'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. Khu Vực */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-[#963C08] flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#963C08]" />
          <span>Khu vực quanh trường</span>
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {['', 'Tân Xã', 'Thạch Hòa', 'Bình Yên', 'Hạ Bằng', 'Phú Cát'].map(areaName => {
            const isSelected = filter.area === areaName;
            return (
              <button
                key={areaName || 'all'}
                onClick={() => updateFilter({ area: areaName })}
                className={`py-2 px-2.5 rounded-xl text-xs font-semibold text-left transition-all border ${
                  isSelected
                    ? 'bg-[#FAF0E1] border-[#963C08] text-[#963C08] font-bold shadow-xs'
                    : 'bg-[#FAF0E1]/70 hover:bg-[#F5DDB9] border-[#ECCB9D]/80 text-[#382619]'
                }`}
              >
                {areaName || 'Tất cả khu vực'}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Khoảng cách tới ĐH FPT */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="font-bold uppercase tracking-wider text-[#382619]">Khoảng cách tới FPT</span>
          <span className="font-bold text-[#963C08]">{filter.maxDistanceKm} km</span>
        </div>
        <input
          type="range"
          min={0.5}
          max={5.0}
          step={0.5}
          value={filter.maxDistanceKm}
          onChange={e => updateFilter({ maxDistanceKm: Number(e.target.value) })}
          className="w-full accent-[#E87916] cursor-pointer h-1.5 bg-[#ECCB9D] rounded-lg"
        />
        <div className="flex justify-between text-[10px] text-[#8C7765]">
          <span>0.5 km (Đi bộ)</span>
          <span>&lt; 5.0 km (Xe máy)</span>
        </div>
      </div>

      {/* 3. Mức giá thuê gốc */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="font-bold uppercase tracking-wider text-[#382619] flex items-center gap-1">
            <Banknote className="w-3.5 h-3.5 text-[#963C08]" />
            <span>Giá thuê tối đa</span>
          </span>
          <span className="font-bold text-[#963C08]">{formatShortPrice(filter.maxPrice)}/tháng</span>
        </div>
        <input
          type="range"
          min={1500000}
          max={5000000}
          step={100000}
          value={filter.maxPrice}
          onChange={e => updateFilter({ maxPrice: Number(e.target.value) })}
          className="w-full accent-[#E87916] cursor-pointer h-1.5 bg-[#ECCB9D] rounded-lg"
        />
        <div className="flex justify-between text-[10px] text-[#8C7765]">
          <span>1.5 tr</span>
          <span>5.0 tr</span>
        </div>
      </div>

      {/* 4. Loại phòng */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-[#963C08] flex items-center gap-1.5">
          <Home className="w-3.5 h-3.5 text-[#963C08]" />
          <span>Kiểu phòng</span>
        </label>
        <select
          value={filter.roomType}
          onChange={e => updateFilter({ roomType: e.target.value })}
          className="w-full text-xs p-2.5 bg-[#FAF0E1] border border-[#ECCB9D] rounded-xl focus:ring-2 focus:ring-[#963C08] font-semibold text-[#382619]"
        >
          <option value="">Tất cả kiểu phòng</option>
          <option value="studio">Studio đầy đủ đồ</option>
          <option value="khep_kin">Phòng khép kín</option>
          <option value="gac_xep">Phòng có gác xép</option>
          <option value="can_ho_mini">Căn hộ mini</option>
          <option value="chung_cu_mini">Chung cư mini (CCMN)</option>
        </select>
      </div>

      {/* 5. Tình trạng phòng */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-[#963C08]">
          Trạng thái phòng
        </label>
        <select
          value={filter.status}
          onChange={e => updateFilter({ status: e.target.value })}
          className="w-full text-xs p-2.5 bg-[#FAF0E1] border border-[#ECCB9D] rounded-xl focus:ring-2 focus:ring-[#963C08] font-semibold text-[#382619]"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="available">Chỉ phòng còn trống (Available)</option>
          <option value="occupied">Đã có người thuê (Occupied)</option>
          <option value="needs_verification">Cần xác minh lại</option>
        </select>
      </div>

      {/* 6. Số người ở */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-[#963C08] flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-[#963C08]" />
          <span>Số người ở phù hợp</span>
        </label>
        <div className="grid grid-cols-4 gap-1.5 text-xs">
          {[0, 1, 2, 3].map(num => (
            <button
              key={num}
              onClick={() => updateFilter({ occupancy: num })}
              className={`py-1.5 rounded-lg font-bold border transition-colors ${
                filter.occupancy === num
                  ? 'bg-[#963C08] text-[#FFF8EC] border-[#963C08]'
                  : 'bg-[#FAF0E1] hover:bg-[#F5DDB9] border-[#ECCB9D]/80 text-[#382619]'
              }`}
            >
              {num === 0 ? 'Mọi số' : `${num} người`}
            </button>
          ))}
        </div>
      </div>

      {/* 7. Chỉ phòng đã xác thực tận nơi */}
      <div className="pt-2">
        <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#606439]/10 border border-[#606439]/30 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={filter.onlyVerified}
            onChange={e => updateFilter({ onlyVerified: e.target.checked })}
            className="w-4 h-4 rounded accent-[#606439]"
          />
          <div className="text-xs">
            <span className="font-bold text-[#606439] block flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#606439]" />
              Đã kiểm định tận nơi
            </span>
            <span className="text-[11px] text-[#4F532E] font-medium">Chỉ hiển thị phòng có người HolaStay tới kiểm tra</span>
          </div>
        </label>
      </div>

      {/* 8. Tiện nghi phổ biến */}
      <div className="space-y-2 pt-2 border-t border-[#ECCB9D]/60">
        <label className="text-xs font-bold uppercase tracking-wider text-[#963C08]">
          Tiện nghi mong muốn
        </label>
        <div className="flex flex-wrap gap-1.5">
          {COMMON_AMENITIES.map(amenity => {
            const isChecked = filter.selectedAmenities.includes(amenity);
            return (
              <button
                key={amenity}
                onClick={() => handleAmenityToggle(amenity)}
                className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1 font-semibold ${
                  isChecked
                    ? 'bg-[#606439] text-[#FFF8EC] border-[#606439]'
                    : 'bg-[#FAF0E1] hover:bg-[#F5DDB9] text-[#382619] border-[#ECCB9D]/80'
                }`}
              >
                {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                <span>{amenity}</span>
              </button>
            );
          })}
        </div>
      </div>

      {onCloseMobile && (
        <div className="pt-2 lg:hidden">
          <button
            onClick={onCloseMobile}
            className="w-full bg-[#963C08] text-[#FFF8EC] font-bold py-2.5 rounded-xl text-xs"
          >
            Áp dụng bộ lọc
          </button>
        </div>
      )}
    </div>
  );
};
