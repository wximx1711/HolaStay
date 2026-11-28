import React, { useState } from 'react';
import { Room } from '../../types/room';
import { calculateCostBreakdown } from '../../utils/calculator';
import { formatCurrency } from '../../utils/formatters';
import { Calculator, Zap, Droplets, Wifi, ShieldAlert, Sparkles, Bike, Users } from 'lucide-react';

interface HolaCostCalculatorProps {
  room: Room;
}

export const HolaCostCalculator: React.FC<HolaCostCalculatorProps> = ({ room }) => {
  const [occupants, setOccupants] = useState<number>(1);
  const [kwh, setKwh] = useState<number>(85);
  const [waterUnits, setWaterUnits] = useState<number>(3);
  const [hasMotorbike, setHasMotorbike] = useState<boolean>(true);

  const breakdown = calculateCostBreakdown({
    room,
    occupantsCount: occupants,
    estimatedKwh: kwh,
    estimatedWaterUnits: waterUnits,
    hasMotorbike,
  });

  // Preset scenarios
  const applyPreset = (preset: 'saving' | 'normal' | 'heavy') => {
    if (preset === 'saving') {
      setOccupants(1);
      setKwh(45);
      setWaterUnits(2);
      setHasMotorbike(true);
    } else if (preset === 'normal') {
      setOccupants(1);
      setKwh(85);
      setWaterUnits(3);
      setHasMotorbike(true);
    } else {
      setOccupants(Math.min(2, room.maxOccupancy));
      setKwh(160);
      setWaterUnits(5);
      setHasMotorbike(true);
    }
  };

  return (
    <div className="bg-gradient-to-br from-[#2D1B10] via-[#23160D] to-[#1B0F09] text-[#FFF8EC] rounded-2xl p-6 sm:p-7 shadow-xl border border-[#523824] relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-56 h-56 bg-warm-orange/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#442B1A]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-terracotta/25 text-warm-orange flex items-center justify-center border border-terracotta/40">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold tracking-tight text-[#FFF8EC]">HolaCost™ Calculator</h3>
              <span className="text-[11px] font-semibold bg-warm-orange/20 text-warm-orange border border-warm-orange/40 px-2 py-0.5 rounded-full">
                Trụ cột 2
              </span>
            </div>
            <p className="text-xs text-[#D9C1A5]">
              Dự toán tổng chi phí thực tế hàng tháng — Không phụ phí ẩn
            </p>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-1.5 bg-[#1B0F09]/90 p-1 rounded-xl border border-[#442B1A] text-xs">
          <button
            onClick={() => applyPreset('saving')}
            className={`px-2.5 py-1 rounded-lg transition-colors ${
              kwh === 45 ? 'bg-terracotta text-white font-medium shadow-sm' : 'text-[#D9C1A5] hover:text-white'
            }`}
          >
            Tiết kiệm
          </button>
          <button
            onClick={() => applyPreset('normal')}
            className={`px-2.5 py-1 rounded-lg transition-colors ${
              kwh === 85 ? 'bg-terracotta text-white font-medium shadow-sm' : 'text-[#D9C1A5] hover:text-white'
            }`}
          >
            Tiêu chuẩn
          </button>
          <button
            onClick={() => applyPreset('heavy')}
            className={`px-2.5 py-1 rounded-lg transition-colors ${
              kwh === 160 ? 'bg-terracotta text-white font-medium shadow-sm' : 'text-[#D9C1A5] hover:text-white'
            }`}
          >
            Dùng nhiều
          </button>
        </div>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 my-5">
        {/* Occupants */}
        <div className="bg-[#1E110A]/60 p-4 rounded-xl border border-[#442B1A]">
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs font-semibold text-[#D9C1A5] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-warm-orange" />
              <span>Số người ở</span>
            </label>
            <span className="text-sm font-bold text-warm-orange">{occupants} người</span>
          </div>
          <input
            type="range"
            min={1}
            max={room.maxOccupancy}
            value={occupants}
            onChange={e => setOccupants(Number(e.target.value))}
            className="w-full accent-warm-orange cursor-pointer h-1.5 bg-[#3B2516] rounded-lg"
          />
          <div className="flex justify-between text-[10px] text-[#A68A72] mt-1">
            <span>1 người</span>
            <span>Tối đa: {room.maxOccupancy} người</span>
          </div>
        </div>

        {/* Electricity Slider */}
        <div className="bg-[#1E110A]/60 p-4 rounded-xl border border-[#442B1A]">
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs font-semibold text-[#D9C1A5] flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-warm-orange" />
              <span>Điện tiêu thụ</span>
            </label>
            <span className="text-sm font-bold text-warm-orange">{kwh} kWh</span>
          </div>
          <input
            type="range"
            min={30}
            max={250}
            step={5}
            value={kwh}
            onChange={e => setKwh(Number(e.target.value))}
            className="w-full accent-warm-orange cursor-pointer h-1.5 bg-[#3B2516] rounded-lg"
          />
          <div className="flex justify-between text-[10px] text-[#A68A72] mt-1">
            <span>Đơn giá: {formatCurrency(room.utilities.electricityPerKwh)}/kWh</span>
            <span>~{kwh > 100 ? 'Bật điều hòa thường xuyên' : 'Dùng vừa phải'}</span>
          </div>
        </div>

        {/* Water & Parking options */}
        <div className="bg-[#1E110A]/60 p-4 rounded-xl border border-[#442B1A] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#D9C1A5] flex items-center gap-1.5 font-semibold">
              <Droplets className="w-3.5 h-3.5 text-olive" />
              <span>Nước sinh hoạt</span>
            </span>
            <span className="text-xs font-semibold text-olive">
              {room.utilities.waterBillingType === 'per_person'
                ? `${formatCurrency(room.utilities.waterPrice)}/người`
                : `${formatCurrency(room.utilities.waterPrice)}/m³`}
            </span>
          </div>

          <label className="flex items-center gap-2 mt-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hasMotorbike}
              onChange={e => setHasMotorbike(e.target.checked)}
              className="rounded accent-terracotta w-4 h-4"
            />
            <span className="text-xs text-[#E8D6C3] flex items-center gap-1.5">
              <Bike className="w-3.5 h-3.5 text-[#A68A72]" />
              Gửi xe máy / xe điện ({room.utilities.parkingFee === 0 ? 'Miễn phí' : formatCurrency(room.utilities.parkingFee)})
            </span>
          </label>
        </div>
      </div>

      {/* Real Cost Table Breakdown */}
      <div className="bg-[#1A0E08]/80 rounded-xl p-4 border border-[#3D2516] mb-5">
        <h4 className="text-xs font-bold text-[#A68A72] uppercase tracking-wider mb-3">
          Bảng kê chi tiết từng khoản (Dự kiến)
        </h4>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-2.5 bg-[#28170E]/70 rounded-lg border border-[#442B1A]">
            <span className="text-[#A68A72] block text-[11px]">Tiền phòng cơ bản</span>
            <span className="text-sm font-semibold text-white">{formatCurrency(breakdown.baseRent)}</span>
          </div>

          <div className="p-2.5 bg-[#28170E]/70 rounded-lg border border-[#442B1A]">
            <span className="text-[#A68A72] block text-[11px]">Tiền điện ({kwh} kWh)</span>
            <span className="text-sm font-semibold text-warm-orange">{formatCurrency(breakdown.electricityCost)}</span>
          </div>

          <div className="p-2.5 bg-[#28170E]/70 rounded-lg border border-[#442B1A]">
            <span className="text-[#A68A72] block text-[11px]">Tiền nước ({occupants} người)</span>
            <span className="text-sm font-semibold text-[#8EB855]">{formatCurrency(breakdown.waterCost)}</span>
          </div>

          <div className="p-2.5 bg-[#28170E]/70 rounded-lg border border-[#442B1A]">
            <span className="text-[#A68A72] block text-[11px]">Mạng Internet</span>
            <span className="text-sm font-semibold text-white">{formatCurrency(breakdown.internetCost)}</span>
          </div>

          <div className="p-2.5 bg-[#28170E]/70 rounded-lg border border-[#442B1A]">
            <span className="text-[#A68A72] block text-[11px]">Dịch vụ (rác, vệ sinh)</span>
            <span className="text-sm font-semibold text-white">{formatCurrency(breakdown.serviceCost)}</span>
          </div>

          <div className="p-2.5 bg-[#28170E]/70 rounded-lg border border-[#442B1A]">
            <span className="text-[#A68A72] block text-[11px]">Phí gửi xe</span>
            <span className="text-sm font-semibold text-white">
              {breakdown.parkingCost === 0 ? 'Miễn phí' : formatCurrency(breakdown.parkingCost)}
            </span>
          </div>
        </div>
      </div>

      {/* Final Grand Total Display */}
      <div className="bg-[#34180A]/90 border border-warm-orange/40 rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-inner">
        <div>
          <span className="text-xs uppercase tracking-wider text-warm-orange font-bold block">
            Tổng chi phí hàng tháng ước tính (HolaCost)
          </span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#FFA756] tracking-tight">
              {formatCurrency(breakdown.totalEstimatedMonthly)}
            </span>
            <span className="text-xs text-[#D9C1A5]">/ tháng cả phòng</span>
          </div>
        </div>

        {occupants > 1 && (
          <div className="bg-[#241208]/90 px-4 py-2 rounded-xl border border-[#5E3116] text-right">
            <span className="text-[11px] text-[#D9C1A5] block font-medium">Mỗi bạn chỉ trả khoảng</span>
            <span className="text-lg font-bold text-white">
              {formatCurrency(breakdown.costPerPerson)}
            </span>
            <span className="text-[11px] text-warm-orange font-medium"> / người / tháng</span>
          </div>
        )}
      </div>

      {/* Transparency Note */}
      <div className="mt-3.5 flex items-start gap-2 text-[11px] text-[#C4A990] leading-normal">
        <Sparkles className="w-3.5 h-3.5 text-warm-orange shrink-0 mt-0.5" />
        <p>
          Bảng tính mang tính minh bạch dựa trên đơn giá cam kết thực tế của chủ trọ đã được HolaStay kiểm định.
          Số tiền thực tế có thể thay đổi nhẹ tùy theo chỉ số công tơ điện nước tiêu thụ của bạn.
        </p>
      </div>
    </div>
  );
};
