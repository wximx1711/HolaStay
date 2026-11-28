import React from 'react';
import { roomRepository } from '../../services/roomRepository';
import { formatCurrency } from '../../utils/formatters';
import {
  Building2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

export const DashboardStats: React.FC = () => {
  const stats = roomRepository.getStats();

  const cards = [
    {
      label: 'Tổng phòng quản lý',
      value: stats.totalRooms,
      sub: 'Trên toàn địa bàn Hòa Lạc',
      icon: <Building2 className="w-5 h-5 text-terracotta" />,
      bg: 'bg-[#F5DDB9]/50 border-[#ECCB9D]',
    },
    {
      label: 'Phòng còn trống',
      value: stats.availableRooms,
      sub: 'Đang sẵn sàng đón sinh viên',
      icon: <CheckCircle2 className="w-5 h-5 text-olive" />,
      bg: 'bg-olive/15 border-olive/30',
    },
    {
      label: 'Đã có người thuê',
      value: stats.occupiedRooms,
      sub: 'Tỷ lệ lấp đầy cao',
      icon: <Clock className="w-5 h-5 text-[#7A604D]" />,
      bg: 'bg-[#F5DDB9]/30 border-[#ECCB9D]',
    },
    {
      label: 'Cần tái xác minh',
      value: stats.needsVerification,
      sub: 'Dữ liệu quá 30 ngày',
      icon: <AlertTriangle className="w-5 h-5 text-warm-orange" />,
      bg: 'bg-warm-orange/15 border-warm-orange/30',
    },
    {
      label: 'Đã xác thực tận nơi',
      value: stats.totalVerified,
      sub: 'Có biên bản đo đạc laser',
      icon: <ShieldCheck className="w-5 h-5 text-terracotta" />,
      bg: 'bg-terracotta/15 border-terracotta/30',
    },
    {
      label: 'Giá thuê trung bình',
      value: formatCurrency(stats.avgRent),
      sub: 'Khảo sát thực tế Hòa Lạc',
      icon: <TrendingUp className="w-5 h-5 text-warm-orange" />,
      bg: 'bg-[#FFF8EC] border-[#ECCB9D]',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
      {cards.map((c, i) => (
        <div
          key={i}
          className={`p-4 rounded-2xl border ${c.bg} flex flex-col justify-between shadow-xs`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              {c.label}
            </span>
            <div className="p-1.5 bg-white rounded-lg shadow-xs">{c.icon}</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {c.value}
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5 truncate">{c.sub}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
