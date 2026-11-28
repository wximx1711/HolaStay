import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Room } from '../../types/room';
import { useApp } from '../../contexts/AppContext';
import { HolaStatusBadge } from './HolaStatusBadge';
import { ContactModal } from './ContactModal';
import { SmartImage } from '../common/SmartImage';
import { formatCurrency, formatShortPrice, getRoomTypeLabel } from '../../utils/formatters';
import { getDefaultEstimatedTotal } from '../../utils/calculator';
import {
  MapPin,
  Scale,
  Check,
  Maximize2,
  Users,
  Sparkles,
  PhoneCall,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  PlayCircle,
  Star,
} from 'lucide-react';

interface HolaCardProps {
  room: Room;
  viewMode?: 'grid' | 'list';
}

export const HolaCard: React.FC<HolaCardProps> = ({ room, viewMode = 'grid' }) => {
  const { isComparing, addToComparison, removeFromComparison } = useApp();
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [contactOpen, setContactOpen] = useState(false);

  const comparing = isComparing(room.id);
  const estimatedTotal = getDefaultEstimatedTotal(room);
  const reviewsCount = room.reviews?.length || 0;
  const avgRating = reviewsCount > 0
    ? (room.reviews!.reduce((sum, r) => sum + r.rating, 0) / reviewsCount).toFixed(1)
    : null;

  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (comparing) {
      removeFromComparison(room.id);
    } else {
      addToComparison(room.id);
    }
  };

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImgIndex(prev => (prev + 1) % room.images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImgIndex(prev => (prev - 1 + room.images.length) % room.images.length);
  };

  return (
    <>
      <article
        className={`group bg-[#FFF8EC] rounded-2xl border border-[#ECCB9D] hover:border-[#963C08] shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex ${
          viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col'
        }`}
      >
        {/* Media Container */}
        <div
          className={`relative overflow-hidden bg-[#FAF0E1] ${
            viewMode === 'list' ? 'sm:w-80 h-56 sm:h-auto shrink-0' : 'h-52 w-full'
          }`}
        >
          <SmartImage
            src={room.images[currentImgIndex] || room.thumbnail}
            alt={room.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Image navigation controls if multiple images */}
          {room.images.length > 1 && (
            <div className="absolute inset-0 flex items-center justify-between p-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={prevImage}
                className="w-7 h-7 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-xs transition-colors"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextImage}
                className="w-7 h-7 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-xs transition-colors"
                aria-label="Next image"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Top Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
            <span className="bg-[#23160D]/85 backdrop-blur-md text-[#FFF8EC] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              {room.area}
            </span>
            <span className="bg-[#606439]/90 backdrop-blur-md text-[#FFF8EC] text-[10px] font-bold px-2 py-0.5 rounded-full">
              {getRoomTypeLabel(room.roomType)}
            </span>
            {room.videoUrl && (
              <span className="bg-rose-950/85 backdrop-blur-md text-rose-300 border border-rose-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <PlayCircle className="w-3 h-3 text-rose-400" />
                <span>Video review</span>
              </span>
            )}
          </div>

          {/* Compare toggle button on top right */}
          <button
            onClick={handleCompareClick}
            title={comparing ? 'Bỏ so sánh' : 'Thêm vào HolaCompare'}
            className={`absolute top-3 right-3 z-10 p-1.5 rounded-full backdrop-blur-md transition-all shadow-md ${
              comparing
                ? 'bg-[#963C08] text-[#FFF8EC] ring-2 ring-[#E87916]'
                : 'bg-[#FFF8EC]/90 text-[#382619] hover:bg-[#FFF8EC] hover:text-[#963C08]'
            }`}
          >
            {comparing ? <Check className="w-4 h-4 stroke-[3]" /> : <Scale className="w-4 h-4" />}
          </button>

          {/* Bottom Distance & Image Count Pill */}
          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
            <span className="inline-flex items-center gap-1 bg-[#23160D]/85 backdrop-blur-md text-[#FFF8EC] text-[11px] font-semibold px-2 py-0.5 rounded-md">
              <MapPin className="w-3 h-3 text-[#E87916]" />
              FPT {room.distanceToFptKm} km • VNU {room.distanceToVnuKm || (room.distanceToFptKm + 1.2).toFixed(1)} km
            </span>
            {room.images.length > 1 && (
              <span className="bg-[#23160D]/85 backdrop-blur-md text-[#DACDBD] text-[10px] font-medium px-1.5 py-0.5 rounded-md">
                {currentImgIndex + 1}/{room.images.length}
              </span>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
          <div>
            {/* Status & Verified date row & Rating */}
            <div className="mb-2 flex items-center justify-between flex-wrap gap-1">
              <HolaStatusBadge
                status={room.status}
                isVerified={room.isVerified}
                verifiedAt={room.verifiedAt}
                size="sm"
              />
              {avgRating && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#E87916] bg-[#E87916]/10 px-2 py-0.5 rounded-full border border-[#E87916]/30">
                  <Star className="w-3 h-3 text-[#E87916] fill-[#E87916]" />
                  <span>{avgRating}</span>
                  <span className="text-[10px] text-[#A34C08] font-normal">({reviewsCount} đã ở)</span>
                </span>
              )}
            </div>

            {/* Room Title */}
            <h3 className="font-bold text-[#382619] text-base leading-snug hover:text-[#963C08] transition-colors line-clamp-1 mb-1">
              <Link to={`/rooms/${room.id}`}>{room.title}</Link>
            </h3>

            {/* Address */}
            <p className="text-xs text-[#8C7765] line-clamp-1 mb-3 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#963C08] shrink-0" />
              <span>{room.address}</span>
            </p>

            {/* Specs row (Size, Occupancy, Floor) */}
            <div className="flex items-center gap-3 text-xs text-[#8C7765] mb-3 pb-3 border-b border-[#ECCB9D]/60 font-medium">
              <span className="flex items-center gap-1">
                <Maximize2 className="w-3.5 h-3.5 text-[#963C08]" />
                {room.sizeM2} m²
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-[#963C08]" />
                Tối đa {room.maxOccupancy} người
              </span>
              {room.floor && (
                <>
                  <span>•</span>
                  <span>Tầng {room.floor}</span>
                </>
              )}
            </div>

            {/* Amenities Pills */}
            <div className="flex flex-wrap gap-1 mb-4">
              {room.amenities.slice(0, 3).map((amenity, idx) => (
                <span
                  key={idx}
                  className="bg-[#FAF0E1] text-[#382619] text-[11px] px-2 py-0.5 rounded-md font-semibold border border-[#ECCB9D]/60"
                >
                  {amenity}
                </span>
              ))}
              {room.amenities.length > 3 && (
                <span className="text-[#8C7765] text-[11px] px-1 py-0.5 font-semibold">
                  +{room.amenities.length - 3}
                </span>
              )}
            </div>
          </div>

          {/* Pricing & Actions */}
          <div className="pt-3 border-t border-[#ECCB9D]/60 flex flex-col gap-3">
            {/* HolaCost Transparent Highlight */}
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-[10px] text-[#8C7765] block font-semibold">Tiền phòng gốc:</span>
                <span className="text-base font-extrabold text-[#382619]">
                  {formatCurrency(room.baseRent)}
                  <span className="text-xs font-normal text-[#8C7765]">/tháng</span>
                </span>
              </div>

              {/* Total Estimated All-in Cost */}
              <div className="text-right">
                <span className="text-[10px] text-[#963C08] font-bold flex items-center justify-end gap-0.5">
                  <Sparkles className="w-2.5 h-2.5 text-[#E87916]" />
                  HolaCost™ trọn gói:
                </span>
                <span className="text-sm font-extrabold text-[#963C08] bg-[#963C08]/10 px-2 py-0.5 rounded-lg border border-[#963C08]/30 inline-block shadow-xs">
                  ~{formatShortPrice(estimatedTotal)}/tháng
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => setContactOpen(true)}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-[#ECCB9D] hover:border-[#606439] text-[#606439] hover:bg-[#606439]/10 text-xs font-bold transition-all"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Liên hệ</span>
              </button>

              <Link
                to={`/rooms/${room.id}`}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#963C08] hover:bg-[#7E3105] text-[#FFF8EC] text-xs font-bold transition-colors shadow-xs"
              >
                <span>Chi tiết</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </article>

      {/* Safe Contact Modal */}
      <ContactModal
        room={room}
        isOpen={contactOpen}
        onClose={() => setContactOpen(false)}
      />
    </>
  );
};
