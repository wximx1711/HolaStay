import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import { formatShortPrice } from '../../utils/formatters';
import { SmartImage } from '../common/SmartImage';
import { Scale, X, ArrowRight, Trash2 } from 'lucide-react';

export const HolaCompareBar: React.FC = () => {
  const { comparisonIds, rooms, removeFromComparison, clearComparison } = useApp();

  if (comparisonIds.length === 0) return null;

  const selectedRooms = rooms.filter(r => comparisonIds.includes(r.id));

  return (
    <aside aria-label="Khay so sánh phòng" className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-11/12 max-w-3xl animate-slide-up">
      <div className="bg-[#24150D]/95 backdrop-blur-md text-[#FFF8EC] rounded-2xl shadow-2xl border border-[#523824] p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        {/* Left info & count */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-terracotta/25 text-warm-orange flex items-center justify-center border border-terracotta/40 shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-[#FFF8EC]">HolaCompare™</span>
              <span className="bg-warm-orange/20 text-warm-orange text-[11px] font-semibold px-2 py-0.5 rounded-full border border-warm-orange/40">
                {comparisonIds.length}/3 phòng
              </span>
            </div>
            <span className="text-[11px] text-[#A68A72] hidden sm:inline">
              So sánh đối đầu tổng chi phí, diện tích & tiện nghi
            </span>
          </div>
        </div>

        {/* Selected Room Thumbnails */}
        <div className="flex items-center gap-2 overflow-x-auto py-1">
          {selectedRooms.map(room => (
            <div
              key={room.id}
              className="flex items-center gap-2 bg-[#1A0E08]/80 pl-1.5 pr-2 py-1 rounded-xl border border-[#442B1A] text-xs shrink-0 relative group"
            >
              <div className="w-7 h-7 rounded-lg overflow-hidden shrink-0">
                <SmartImage
                  src={room.thumbnail}
                  alt={room.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="max-w-[100px] truncate">
                <span className="block font-semibold text-[#FFF8EC] truncate text-[11px]">{room.title}</span>
                <span className="text-[10px] text-warm-orange font-medium">{formatShortPrice(room.baseRent)}</span>
              </div>
              <button
                onClick={() => removeFromComparison(room.id)}
                className="text-[#A68A72] hover:text-rose-400 p-0.5 rounded transition-colors"
                title="Xóa khỏi so sánh"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={clearComparison}
            className="text-[#A68A72] hover:text-[#FFF8EC] text-xs p-2 rounded-lg hover:bg-white/10 transition-colors"
            title="Xóa toàn bộ"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <Link
            to="/compare"
            className="flex items-center gap-1.5 bg-terracotta hover:bg-[#7D3206] text-white font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-md"
          >
            <span>So sánh chi tiết</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </aside>
  );
};
