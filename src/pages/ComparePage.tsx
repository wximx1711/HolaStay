import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { formatCurrency } from '../utils/formatters';
import { getDefaultEstimatedTotal } from '../utils/calculator';
import { HolaStatusBadge } from '../components/rooms/HolaStatusBadge';
import { ContactModal } from '../components/rooms/ContactModal';
import { SmartImage } from '../components/common/SmartImage';
import { Room } from '../types/room';
import {
  Scale,
  X,
  Plus,
  Check,
  Minus,
  Sparkles,
  MapPin,
  Trash2,
} from 'lucide-react';

const MATRIX_AMENITIES = [
  'Điều hòa Inverter',
  'Bình nóng lạnh',
  'Tủ lạnh',
  'Máy giặt riêng',
  'Ban công thoáng gió',
  'Thang máy',
  'Khóa vân tay',
  'Giờ giấc tự do',
  'Không chung chủ',
  'Bếp riêng nấu ăn',
];

export const ComparePage: React.FC = () => {
  const { comparisonIds, rooms, removeFromComparison, clearComparison, addToComparison } = useApp();
  const [selectedContactRoom, setSelectedContactRoom] = useState<Room | null>(null);

  const selectedRooms = rooms.filter(r => comparisonIds.includes(r.id));
  const publicRooms = rooms.filter(r => r.isVisible);

  // Available rooms to add if under 3
  const availableToAdd = publicRooms
    .filter(r => !comparisonIds.includes(r.id))
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-20">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#ECCB9D]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-terracotta bg-[#F5DDB9]/50 border border-[#ECCB9D] px-2.5 py-0.5 rounded-full">
              Tính năng độc quyền
            </span>
            <span className="text-xs text-[#7A604D]">
              {selectedRooms.length} / 3 phòng được chọn
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-terracotta mt-1">
            HolaCompare™ — So Sánh Phòng Đối Đầu
          </h1>
          <p className="text-xs sm:text-sm text-[#5C4533] mt-1">
            Minh bạch từng khoản tiền phòng, đơn giá điện nước và tiện nghi để bạn đưa ra quyết định tốt nhất.
          </p>
        </div>

        {selectedRooms.length > 0 && (
          <button
            onClick={clearComparison}
            className="inline-flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-700 font-semibold px-3 py-2 rounded-xl border border-rose-200 hover:bg-rose-50 transition-colors w-fit"
          >
            <Trash2 className="w-4 h-4" />
            <span>Xóa tất cả ({selectedRooms.length})</span>
          </button>
        )}
      </div>

      {selectedRooms.length === 0 ? (
        /* Empty state */
        <div className="bg-[#FFF8EC] rounded-3xl border border-[#ECCB9D] p-12 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-3xl bg-warm-orange/15 text-warm-orange flex items-center justify-center mx-auto border border-warm-orange/30">
            <Scale className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-[#382619]">
            Chưa có phòng nào trong danh sách so sánh
          </h2>
          <p className="text-xs text-[#5C4533] max-w-md mx-auto leading-relaxed">
            Bạn có thể chọn tối đa 3 phòng từ trang tìm kiếm hoặc chọn nhanh các phòng được đề xuất dưới đây để bắt đầu so sánh.
          </p>

          <div className="pt-4 max-w-2xl mx-auto">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#7A604D] mb-3">
              Gợi ý thêm nhanh các phòng tiêu biểu:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {availableToAdd.slice(0, 2).map(r => (
                <div
                  key={r.id}
                  className="p-3 bg-[#FFF8EC] rounded-2xl border border-[#ECCB9D] flex items-center justify-between gap-3 shadow-xs"
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                    <SmartImage src={r.thumbnail} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 truncate">
                    <span className="font-bold text-xs text-[#382619] block truncate">{r.title}</span>
                    <span className="text-[11px] text-terracotta font-semibold">
                      {formatCurrency(r.baseRent)} • {r.area}
                    </span>
                  </div>
                  <button
                    onClick={() => addToComparison(r.id)}
                    className="p-1.5 bg-terracotta hover:bg-[#7D3206] text-white rounded-lg text-xs shrink-0 transition-colors"
                    title="Thêm phòng này"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* COMPARISON MATRIX TABLE */
        <div className="space-y-6">
          <div className="bg-[#FFF8EC] rounded-3xl border border-[#ECCB9D] shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[700px]">
              {/* Header Row: Room Cards */}
              <thead>
                <tr className="border-b border-[#ECCB9D] bg-[#F5DDB9]/40">
                  <th className="p-4 w-48 text-[#7A604D] font-bold uppercase tracking-wider text-[11px]">
                    Thông số so sánh
                  </th>
                  {selectedRooms.map(room => (
                    <th key={room.id} className="p-4 w-72 align-top">
                      <div className="relative bg-white rounded-2xl border border-[#ECCB9D] p-3 shadow-xs space-y-2">
                        {/* Remove button */}
                        <button
                          onClick={() => removeFromComparison(room.id)}
                          className="absolute -top-2 -right-2 bg-rose-500 hover:bg-rose-600 text-white rounded-full p-1 shadow-md transition-colors"
                          title="Xóa phòng này"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>

                        <div className="w-full h-32 rounded-xl overflow-hidden">
                          <SmartImage
                            src={room.thumbnail}
                            alt={room.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] uppercase font-bold text-terracotta bg-[#F5DDB9]/60 px-2 py-0.5 rounded-full inline-block">
                            {room.area} • {room.distanceToFptKm} km FPT
                          </span>
                          <h4 className="font-bold text-sm text-[#382619] line-clamp-1">
                            {room.title}
                          </h4>
                        </div>

                        {/* Quick Contact & View Detail */}
                        <div className="grid grid-cols-2 gap-1.5 pt-1">
                          <button
                            onClick={() => setSelectedContactRoom(room)}
                            className="w-full py-1.5 bg-terracotta/10 hover:bg-terracotta/20 text-terracotta text-[11px] font-semibold rounded-lg text-center transition-colors"
                          >
                            Liên hệ
                          </button>
                          <Link
                            to={`/rooms/${room.id}`}
                            className="w-full py-1.5 bg-[#F5DDB9]/30 hover:bg-[#F5DDB9]/60 text-[#382619] text-[11px] font-semibold rounded-lg text-center transition-colors border border-[#ECCB9D]"
                          >
                            Chi tiết
                          </Link>
                        </div>
                      </div>
                    </th>
                  ))}

                  {/* Empty Slot if < 3 */}
                  {selectedRooms.length < 3 && (
                    <th className="p-4 w-72 align-top">
                      <div className="h-full border-2 border-dashed border-[#ECCB9D] rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-3 bg-[#F5DDB9]/20">
                        <div className="w-10 h-10 rounded-full bg-[#F5DDB9]/60 text-terracotta flex items-center justify-center">
                          <Plus className="w-5 h-5" />
                        </div>
                        <span className="font-semibold text-[#382619] text-xs">Thêm phòng thứ {selectedRooms.length + 1}</span>
                        <Link
                          to="/rooms"
                          className="text-[11px] text-terracotta hover:underline font-bold"
                        >
                          Chọn từ kho phòng →
                        </Link>
                      </div>
                    </th>
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#ECCB9D]/60 text-xs text-[#382619]">
                {/* 1. Base Rent */}
                <tr className="hover:bg-[#F5DDB9]/25 transition-colors">
                  <td className="p-4 font-bold text-[#382619] bg-[#F5DDB9]/25">
                    Tiền phòng cơ bản
                  </td>
                  {selectedRooms.map(room => (
                    <td key={room.id} className="p-4">
                      <span className="text-base font-extrabold text-[#382619]">
                        {formatCurrency(room.baseRent)}
                      </span>
                      <span className="text-[10px] text-[#7A604D] block">/tháng</span>
                    </td>
                  ))}
                  {selectedRooms.length < 3 && <td className="p-4"></td>}
                </tr>

                {/* 2. Signature HolaCost All-in */}
                <tr className="bg-warm-orange/10 hover:bg-warm-orange/15 border-y border-warm-orange/30">
                  <td className="p-4 font-bold text-terracotta bg-[#F5DDB9]/50">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-warm-orange" />
                      <span>HolaCost™ Trọn Gói</span>
                    </div>
                    <span className="text-[10px] text-[#7A604D] font-normal block mt-0.5">
                      (Đã gồm điện 80kWh + nước + wifi + dv)
                    </span>
                  </td>
                  {selectedRooms.map(room => (
                    <td key={room.id} className="p-4">
                      <span className="text-base font-black text-warm-orange bg-white px-2.5 py-1 rounded-lg border border-warm-orange/40 shadow-xs inline-block">
                        ~{formatCurrency(getDefaultEstimatedTotal(room))}
                      </span>
                      <span className="text-[10px] text-[#7A604D] block mt-1">/tháng ước tính</span>
                    </td>
                  ))}
                  {selectedRooms.length < 3 && <td className="p-4"></td>}
                </tr>

                {/* 3. Distance to FPT */}
                <tr className="hover:bg-[#F5DDB9]/25 transition-colors">
                  <td className="p-4 font-bold text-[#382619] bg-[#F5DDB9]/25">
                    Khoảng cách tới ĐH FPT
                  </td>
                  {selectedRooms.map(room => (
                    <td key={room.id} className="p-4 font-bold text-[#382619]">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-warm-orange" />
                        <span>{room.distanceToFptKm} km</span>
                      </div>
                      <span className="text-[10px] text-[#7A604D] font-normal">
                        ({room.distanceToFptKm <= 1.0 ? 'Đi bộ ~10p hoặc xe đạp' : 'Đi xe máy ~3-5p'})
                      </span>
                    </td>
                  ))}
                  {selectedRooms.length < 3 && <td className="p-4"></td>}
                </tr>

                {/* 3.1. Distance to VNU */}
                <tr className="hover:bg-[#F5DDB9]/25 transition-colors">
                  <td className="p-4 font-bold text-[#382619] bg-[#F5DDB9]/25">
                    Khoảng cách tới ĐHQG (VNU-Hola)
                  </td>
                  {selectedRooms.map(room => (
                    <td key={room.id} className="p-4 font-bold text-olive">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-olive" />
                        <span>{room.distanceToVnuKm || (room.distanceToFptKm + 1.2).toFixed(1)} km</span>
                      </div>
                      <span className="text-[10px] text-[#7A604D] font-normal">
                        (Xe máy ~4-8 phút)
                      </span>
                    </td>
                  ))}
                  {selectedRooms.length < 3 && <td className="p-4"></td>}
                </tr>

                {/* 4. Size & Occupancy */}
                <tr className="hover:bg-[#F5DDB9]/25 transition-colors">
                  <td className="p-4 font-bold text-[#382619] bg-[#F5DDB9]/25">
                    Diện tích & Sức chứa
                  </td>
                  {selectedRooms.map(room => (
                    <td key={room.id} className="p-4">
                      <div className="font-semibold text-[#382619]">{room.sizeM2} m²</div>
                      <span className="text-[11px] text-[#7A604D]">Tối đa {room.maxOccupancy} người ở</span>
                    </td>
                  ))}
                  {selectedRooms.length < 3 && <td className="p-4"></td>}
                </tr>

                {/* 5. Electricity rate */}
                <tr className="hover:bg-[#F5DDB9]/25 transition-colors">
                  <td className="p-4 font-bold text-[#382619] bg-[#F5DDB9]/25">
                    Đơn giá điện
                  </td>
                  {selectedRooms.map(room => (
                    <td key={room.id} className="p-4 font-bold text-warm-orange">
                      {formatCurrency(room.utilities.electricityPerKwh)} / kWh
                    </td>
                  ))}
                  {selectedRooms.length < 3 && <td className="p-4"></td>}
                </tr>

                {/* 6. Water rate */}
                <tr className="hover:bg-[#F5DDB9]/25 transition-colors">
                  <td className="p-4 font-bold text-[#382619] bg-[#F5DDB9]/25">
                    Đơn giá nước
                  </td>
                  {selectedRooms.map(room => (
                    <td key={room.id} className="p-4 font-bold text-olive">
                      {formatCurrency(room.utilities.waterPrice)}{' '}
                      {room.utilities.waterBillingType === 'per_person' ? '/người' : '/m³'}
                    </td>
                  ))}
                  {selectedRooms.length < 3 && <td className="p-4"></td>}
                </tr>

                {/* 7. Verification Status */}
                <tr className="hover:bg-[#F5DDB9]/25 transition-colors">
                  <td className="p-4 font-bold text-[#382619] bg-[#F5DDB9]/25">
                    Xác thực tận nơi
                  </td>
                  {selectedRooms.map(room => (
                    <td key={room.id} className="p-4">
                      <HolaStatusBadge
                        status={room.status}
                        isVerified={room.isVerified}
                        verifiedAt={room.verifiedAt}
                        size="sm"
                      />
                    </td>
                  ))}
                  {selectedRooms.length < 3 && <td className="p-4"></td>}
                </tr>

                {/* 8. Amenities Check Matrix */}
                <tr className="bg-[#F5DDB9]/40 font-bold text-[#382619] text-[11px]">
                  <td colSpan={selectedRooms.length + 2} className="p-3 uppercase tracking-wider text-terracotta">
                    Đối chiếu danh mục tiện nghi
                  </td>
                </tr>

                {MATRIX_AMENITIES.map(amenity => (
                  <tr key={amenity} className="hover:bg-[#F5DDB9]/25 transition-colors">
                    <td className="p-3 text-[#382619] bg-[#F5DDB9]/25 font-medium">
                      {amenity}
                    </td>
                    {selectedRooms.map(room => {
                      const hasIt = room.amenities.some(a =>
                        a.toLowerCase().includes(amenity.toLowerCase())
                      );
                      return (
                        <td key={room.id} className="p-3 text-center">
                          {hasIt ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-olive/15 text-olive">
                              <Check className="w-4 h-4 stroke-[3]" />
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#F5DDB9]/30 text-[#A68A72]">
                              <Minus className="w-4 h-4" />
                            </span>
                          )}
                        </td>
                      );
                    })}
                    {selectedRooms.length < 3 && <td className="p-3"></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Safe Contact Modal for clicked room in comparison */}
      {selectedContactRoom && (
        <ContactModal
          room={selectedContactRoom}
          isOpen={true}
          onClose={() => setSelectedContactRoom(null)}
        />
      )}
    </div>
  );
};
