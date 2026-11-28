import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { HolaStatusBadge } from '../components/rooms/HolaStatusBadge';
import { HolaCostCalculator } from '../components/rooms/HolaCostCalculator';
import { ContactModal } from '../components/rooms/ContactModal';
import { HolaCard } from '../components/rooms/HolaCard';
import { InteractiveMap } from '../components/map/InteractiveMap';
import { SmartImage } from '../components/common/SmartImage';
import { VerifiedReviewsSection } from '../components/rooms/VerifiedReviewsSection';
import { VideoWalkthroughModal } from '../components/rooms/VideoWalkthroughModal';
import { formatCurrency, formatShortPrice, formatDate, getRoomTypeLabel } from '../utils/formatters';
import { getDefaultEstimatedTotal } from '../utils/calculator';
import {
  ArrowLeft,
  MapPin,
  Maximize2,
  Users,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  PhoneCall,
  Calendar,
  Scale,
  Check,
  Share2,
  Sparkles,
  Building,
  CheckCircle,
  PlayCircle,
  Truck,
} from 'lucide-react';

export const RoomDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { rooms, isComparing, addToComparison, removeFromComparison, showToast } = useApp();

  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [contactOpen, setContactOpen] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  const room = rooms.find(r => r.id === id);

  if (!room) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-dark-espresso">Không tìm thấy thông tin phòng</h2>
        <p className="text-[#6A5A4D] text-sm">
          Phòng trọ này có thể đã bị gỡ bỏ hoặc liên kết không chính xác.
        </p>
        <Link
          to="/rooms"
          className="inline-flex items-center gap-2 bg-terracotta hover:bg-[#7D3206] text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh sách phòng</span>
        </Link>
      </div>
    );
  }

  const comparing = isComparing(room.id);
  const estimatedTotal = getDefaultEstimatedTotal(room);

  // Related rooms (same area or close price, excluding current)
  const relatedRooms = rooms
    .filter(r => r.id !== room.id && r.isVisible && (r.area === room.area || Math.abs(r.baseRent - room.baseRent) <= 500000))
    .slice(0, 3);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Đã sao chép liên kết phòng trọ vào bộ nhớ tạm', 'success');
    }
  };

  const handleCompareToggle = () => {
    if (comparing) {
      removeFromComparison(room.id);
    } else {
      addToComparison(room.id);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8 pb-24">
      {/* Top Breadcrumb & Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-[#7A604D] hover:text-terracotta font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh sách</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF8EC] border border-[#ECCB9D] text-[#382619] hover:bg-[#F5DDB9]/40 transition-colors font-medium shadow-xs"
          >
            <Share2 className="w-3.5 h-3.5 text-warm-orange" />
            <span>Chia sẻ</span>
          </button>

          <button
            onClick={handleCompareToggle}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all font-semibold shadow-xs ${
              comparing
                ? 'bg-terracotta text-white border-terracotta'
                : 'bg-[#FFF8EC] border-[#ECCB9D] text-[#382619] hover:border-warm-orange'
            }`}
          >
            {comparing ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Scale className="w-3.5 h-3.5" />}
            <span>{comparing ? 'Đã thêm vào HolaCompare' : 'Thêm vào so sánh'}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Gallery & Top Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Photo Gallery (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          {/* Main Large Photo */}
          <div className="relative rounded-3xl overflow-hidden bg-[#F5DDB9]/30 h-80 sm:h-[420px] shadow-sm border border-[#ECCB9D]">
            <SmartImage
              src={room.images[activeImgIndex] || room.thumbnail}
              alt={room.title}
              className="w-full h-full object-cover transition-all duration-300"
            />
            {/* Top Badges */}
            <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10">
              <span className="bg-[#24150D]/90 backdrop-blur-md text-[#FFF8EC] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                {room.area}
              </span>
              <span className="bg-terracotta/90 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full">
                {getRoomTypeLabel(room.roomType)}
              </span>
            </div>

            {/* Watch real video button if available */}
            {room.videoUrl && (
              <button
                onClick={() => setVideoModalOpen(true)}
                className="absolute bottom-4 left-4 z-10 bg-warm-orange hover:bg-[#D46B0E] backdrop-blur-md text-white text-xs px-3.5 py-1.5 rounded-full font-bold flex items-center gap-1.5 shadow-lg transition-transform hover:scale-105"
              >
                <PlayCircle className="w-4 h-4 text-white" />
                <span>Xem video quay thật</span>
              </button>
            )}

            <div className="absolute bottom-4 right-4 z-10 bg-[#1D120B]/85 backdrop-blur-md text-[#FFF8EC] text-xs px-3 py-1 rounded-full font-medium">
              Ảnh {activeImgIndex + 1} / {room.images.length}
            </div>
          </div>

          {/* Thumbnails list */}
          {room.images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {room.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImgIndex(idx)}
                  className={`w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    activeImgIndex === idx
                      ? 'border-warm-orange scale-105 shadow-md'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <SmartImage src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Title, Quick Specs & Pricing Box (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <div className="mb-2">
              <HolaStatusBadge
                status={room.status}
                isVerified={room.isVerified}
                verifiedAt={room.verifiedAt}
                showVerificationDetail={true}
              />
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-terracotta leading-tight">
              {room.title}
            </h1>

            <p className="text-xs sm:text-sm text-[#5C4533] mt-2 flex items-start gap-1.5">
              <MapPin className="w-4 h-4 text-warm-orange shrink-0 mt-0.5" />
              <span>{room.address}</span>
            </p>

            {/* Distance to both universities */}
            <div className="mt-2.5 flex flex-wrap gap-2">
              <div className="inline-flex items-center gap-1.5 bg-terracotta/10 text-terracotta text-xs font-semibold px-3 py-1 rounded-full border border-terracotta/30">
                <Sparkles className="w-3.5 h-3.5 text-terracotta" />
                <span>Cách ĐH FPT: {room.distanceToFptKm} km</span>
              </div>
              <div className="inline-flex items-center gap-1.5 bg-olive/10 text-olive text-xs font-semibold px-3 py-1 rounded-full border border-olive/30">
                <Sparkles className="w-3.5 h-3.5 text-olive" />
                <span>Cách ĐHQG (VNU-Hola): {room.distanceToVnuKm || (room.distanceToFptKm + 1.2).toFixed(1)} km</span>
              </div>
            </div>
          </div>

          {/* Quick Specs Cards */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-3 bg-[#FFF8EC] rounded-2xl border border-[#ECCB9D] shadow-xs">
              <Maximize2 className="w-4 h-4 text-warm-orange mx-auto mb-1" />
              <span className="text-[11px] text-[#7A604D] block">Diện tích</span>
              <strong className="text-sm text-[#382619]">{room.sizeM2} m²</strong>
            </div>

            <div className="p-3 bg-[#FFF8EC] rounded-2xl border border-[#ECCB9D] shadow-xs">
              <Users className="w-4 h-4 text-warm-orange mx-auto mb-1" />
              <span className="text-[11px] text-[#7A604D] block">Sức chứa</span>
              <strong className="text-sm text-[#382619]">{room.maxOccupancy} người</strong>
            </div>

            <div className="p-3 bg-[#FFF8EC] rounded-2xl border border-[#ECCB9D] shadow-xs">
              <Building className="w-4 h-4 text-warm-orange mx-auto mb-1" />
              <span className="text-[11px] text-[#7A604D] block">Vị trí tầng</span>
              <strong className="text-sm text-[#382619]">
                {room.floor ? `Tầng ${room.floor}/${room.totalFloors || 5}` : 'Tầng thấp'}
              </strong>
            </div>
          </div>

          {/* Pricing Highlight Card */}
          <div className="p-5 bg-gradient-to-br from-[#2D1B10] via-[#24150D] to-[#1A0E08] text-[#FFF8EC] rounded-3xl shadow-lg border border-[#523824] space-y-4">
            <div className="flex items-baseline justify-between border-b border-[#442B1A] pb-3">
              <div>
                <span className="text-[11px] text-[#D9C1A5] block font-medium">Giá thuê gốc niêm yết:</span>
                <span className="text-2xl sm:text-3xl font-extrabold text-[#FFF8EC]">
                  {formatCurrency(room.baseRent)}
                  <span className="text-xs font-normal text-[#D9C1A5]">/tháng</span>
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-warm-orange font-semibold block">Tiền cọc phòng:</span>
                <span className="text-sm font-semibold text-[#FFF8EC]">
                  {formatCurrency(room.deposit)}
                </span>
              </div>
            </div>

            {/* Estimated Total Pill */}
            <div className="bg-[#1A0E08]/80 p-3 rounded-2xl border border-[#442B1A] flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-warm-orange block">
                  HolaCost™ trọn gói ước tính:
                </span>
                <span className="text-lg font-black text-[#FFA756]">
                  ~{formatShortPrice(estimatedTotal)}/tháng
                </span>
              </div>
              <span className="text-[11px] text-[#D9C1A5]">Đã gồm điện, nước, wifi</span>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => setContactOpen(true)}
                className="flex items-center justify-center gap-2 bg-terracotta hover:bg-[#7D3206] text-white font-bold py-3 px-4 rounded-2xl text-xs transition-all shadow-md"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Liên hệ chủ trọ</span>
              </button>

              <button
                onClick={() => setContactOpen(true)}
                className="flex items-center justify-center gap-2 bg-[#3B2516] hover:bg-[#4E321E] text-[#FFF8EC] font-semibold py-3 px-4 rounded-2xl text-xs transition-colors border border-[#523824]"
              >
                <Calendar className="w-4 h-4 text-warm-orange" />
                <span>Đặt lịch xem</span>
              </button>
            </div>
          </div>

          {/* Landlord Contact Card */}
          <div className="p-4 bg-[#FFF8EC] rounded-2xl border border-[#ECCB9D] flex items-center justify-between shadow-xs">
            <div>
              <span className="text-[11px] text-[#7A604D] block font-medium">Chủ trọ / Quản lý:</span>
              <span className="font-bold text-[#382619] text-sm">{room.landlord.name}</span>
              <span className="text-[11px] text-[#5C4533] block">{room.landlord.responseSpeed}</span>
            </div>
            <button
              onClick={() => setContactOpen(true)}
              className="text-xs font-semibold text-terracotta bg-[#F5DDB9]/40 border border-[#ECCB9D] px-3 py-1.5 rounded-xl hover:bg-[#F5DDB9]/70 transition-colors"
            >
              Xem số điện thoại
            </button>
          </div>
        </div>
      </div>

      {/* SIGNATURE SECTION: HOLACOST CALCULATOR */}
      <section className="pt-4">
        <HolaCostCalculator room={room} />
      </section>

      {/* VERIFICATION DOSSIER & HONEST PROS/CONS */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Verification Dossier */}
        <div className="bg-[#FFF8EC] p-6 sm:p-7 rounded-3xl border border-[#ECCB9D] shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F5DDB9]/50 text-terracotta flex items-center justify-center border border-[#ECCB9D]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-terracotta text-base">Hồ Sơ Xác Thực Tận Nơi (HolaStay Report)</h3>
              <p className="text-xs text-[#7A604D]">
                Thực hiện bởi: {room.verifiedBy} • Ngày: {formatDate(room.verifiedAt)}
              </p>
            </div>
          </div>

          <div className="p-4 bg-[#F5DDB9]/25 rounded-2xl border border-[#ECCB9D] text-xs text-[#5C4533] leading-relaxed">
            <strong className="text-[#382619] block mb-1">Biên bản hiện trường:</strong>
            <p>{room.verificationNotes}</p>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#7A604D] block">
              Tiêu chí đã đạt kiểm định:
            </span>
            <ul className="space-y-1.5 text-xs text-[#382619]">
              {room.verificationCriteriaMet.map((crit, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-olive shrink-0" />
                  <span>{crit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Honest Pros & Cons */}
        <div className="bg-[#FFF8EC] p-6 sm:p-7 rounded-3xl border border-[#ECCB9D] shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-warm-orange/15 text-warm-orange flex items-center justify-center border border-warm-orange/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-terracotta text-base">Đánh Giá Khách Quan Cho Sinh Viên</h3>
              <p className="text-xs text-[#7A604D]">Nói thật ưu & nhược điểm để bạn không mất công đến xem</p>
            </div>
          </div>

          <div className="space-y-3">
            {/* Pros */}
            <div>
              <span className="text-xs font-bold text-olive uppercase tracking-wider block mb-1.5">
                ✓ Điểm cộng thực tế:
              </span>
              <ul className="space-y-1 text-xs text-[#382619]">
                {room.honestPros.map((pro, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-olive/10 p-2 rounded-xl border border-olive/20">
                    <Check className="w-3.5 h-3.5 text-olive shrink-0 mt-0.5" />
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cons */}
            <div>
              <span className="text-xs font-bold text-warm-orange uppercase tracking-wider block mb-1.5">
                ! Điểm cần lưu ý trước khi thuê:
              </span>
              <ul className="space-y-1 text-xs text-[#382619]">
                {room.honestCons.map((con, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-warm-orange/10 p-2 rounded-xl border border-warm-orange/20">
                    <AlertTriangle className="w-3.5 h-3.5 text-warm-orange shrink-0 mt-0.5" />
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* AMENITIES FULL LIST */}
      <section className="bg-[#FFF8EC] p-6 sm:p-7 rounded-3xl border border-[#ECCB9D] shadow-sm space-y-4">
        <h3 className="font-bold text-terracotta text-base">Trang Thiết Bị & Tiện Nghi Trong Phòng</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {room.amenities.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 p-3 bg-[#F5DDB9]/30 rounded-xl border border-[#ECCB9D] text-xs font-medium text-[#382619]"
            >
              <CheckCircle2 className="w-4 h-4 text-olive shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* MINI MAP LOCATION */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-terracotta text-base">Vị Trí Thực Tế Trên Bản Đồ Hòa Lạc</h3>
            <p className="text-xs text-[#7A604D]">
              Tọa độ định vị demo: {room.coordinates[0]}, {room.coordinates[1]} • Cách trường FPT {room.distanceToFptKm} km
            </p>
          </div>
        </div>
        <InteractiveMap rooms={[room]} selectedRoomId={room.id} height="320px" />
      </section>

      {/* VERIFIED TENANT REVIEWS SECTION */}
      <VerifiedReviewsSection room={room} />

      {/* HOLAMOVE MOVING SERVICE CROSS-PROMOTION BRIDGE */}
      <section className="bg-gradient-to-r from-[#2A170C] via-[#23140A] to-[#1D120B] text-[#FFF8EC] p-6 sm:p-8 rounded-3xl border border-warm-orange/40 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 bg-warm-orange/20 text-warm-orange border border-warm-orange/40 text-[11px] font-bold px-3 py-1 rounded-full">
            <Truck className="w-3.5 h-3.5" />
            <span>Độc quyền HolaStay • Trụ Cột 03</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-[#FFF8EC]">
            Ưu Đãi 10% Dịch Vụ Chuyển Trọ HolaMove Có Bê Vác Tận Phòng
          </h3>
          <p className="text-xs text-[#D9C1A5] leading-relaxed">
            92.2% sinh viên khảo sát khẳng định mệt nhất là bê vác tủ lạnh, bàn học và quạt cây lên tầng cao.
            Chốt phòng này xong, hãy để đội xe đối tác & CTV sinh viên HolaMove khuân đồ lên tận nơi cho bạn!
          </p>
        </div>
        <Link
          to={`/moving-service?dest=${encodeURIComponent(room.address)}`}
          className="inline-flex items-center gap-2 bg-terracotta hover:bg-[#7D3206] text-white font-extrabold text-xs px-6 py-3.5 rounded-2xl shadow-lg transition-all shrink-0"
        >
          <Truck className="w-4 h-4" />
          <span>Đặt xe chuyển trọ tới đây</span>
        </Link>
      </section>

      {/* RELATED ROOMS */}
      {relatedRooms.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-[#ECCB9D]">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-terracotta text-base">Phòng Trọ Tương Tự Khu Vực Này</h3>
            <Link to={`/rooms?area=${room.area}`} className="text-xs font-semibold text-terracotta hover:underline">
              Xem thêm các phòng khác tại {room.area}
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedRooms.map(relRoom => (
              <HolaCard key={relRoom.id} room={relRoom} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Contact Bar */}
      <aside aria-label="Thanh liên hệ nhanh" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFF8EC]/95 backdrop-blur-md border-t border-[#ECCB9D] p-3 flex items-center justify-between gap-3 shadow-2xl">
        <div>
          <span className="text-[10px] text-[#7A604D] block">HolaCost trọn gói:</span>
          <span className="text-sm font-black text-terracotta">
            ~{formatShortPrice(estimatedTotal)}/tháng
          </span>
        </div>

        <button
          onClick={() => setContactOpen(true)}
          className="bg-terracotta hover:bg-[#7D3206] text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm flex items-center gap-1.5"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>Liên hệ ngay</span>
        </button>
      </aside>

      {/* Safe Contact Modal */}
      <ContactModal
        room={room}
        isOpen={contactOpen}
        onClose={() => setContactOpen(false)}
      />

      {/* Authentic Video Walkthrough Modal */}
      <VideoWalkthroughModal
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
        videoUrl={room.videoUrl}
        roomTitle={room.title}
        verifiedAt={formatDate(room.verifiedAt)}
      />
    </div>
  );
};
