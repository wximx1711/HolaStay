import React from 'react';
import { RoomStatus } from '../../types/room';
import { getStatusText } from '../../utils/formatters';
import { ShieldCheck, AlertCircle } from 'lucide-react';

interface HolaStatusBadgeProps {
  status: RoomStatus;
  isVerified?: boolean;
  verifiedAt?: string;
  showVerificationDetail?: boolean;
  size?: 'sm' | 'md';
}

export const HolaStatusBadge: React.FC<HolaStatusBadgeProps> = ({
  status,
  isVerified = true,
  verifiedAt,
  showVerificationDetail = false,
  size = 'md',
}) => {
  const statusInfo = getStatusText(status);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {/* Availability Status */}
      <span
        className={`inline-flex items-center gap-1 font-bold rounded-full border ${
          status === 'available'
            ? 'bg-[#606439]/15 text-[#606439] border-[#606439]/30'
            : status === 'occupied'
            ? 'bg-[#DACDBD]/40 text-[#8C7765] border-[#DACDBD]'
            : 'bg-[#E87916]/15 text-[#E87916] border-[#E87916]/30'
        } ${size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1'}`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            status === 'available'
              ? 'bg-[#606439] animate-pulse'
              : status === 'occupied'
              ? 'bg-[#8C7765]'
              : 'bg-[#E87916]'
          }`}
        />
        {statusInfo.label}
      </span>

      {/* Verified On-Site Badge in Olive Green */}
      {isVerified ? (
        <span
          title={verifiedAt ? `Đã cử người đến kiểm tra thực tế ngày ${verifiedAt}` : 'Đã xác thực tận nơi'}
          className={`inline-flex items-center gap-1 font-bold bg-[#606439]/15 text-[#606439] border border-[#606439]/30 rounded-full ${
            size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1'
          }`}
        >
          <ShieldCheck className={size === 'sm' ? 'w-3 h-3 text-[#606439]' : 'w-3.5 h-3.5 text-[#606439]'} />
          <span>Đã xác thực tận nơi</span>
          {showVerificationDetail && verifiedAt && (
            <span className="text-[#606439] font-normal">({verifiedAt})</span>
          )}
        </span>
      ) : (
        <span
          className={`inline-flex items-center gap-1 font-bold bg-[#E87916]/15 text-[#E87916] border border-[#E87916]/30 rounded-full ${
            size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1'
          }`}
        >
          <AlertCircle className="w-3 h-3 text-[#E87916]" />
          <span>Chờ xác minh lại</span>
        </span>
      )}
    </div>
  );
};
