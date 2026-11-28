import React, { useState } from 'react';
import { Room } from '../../types/room';
import { useApp } from '../../contexts/AppContext';
import {
  X,
  Phone,
  MessageSquare,
  Calendar,
  CheckCircle2,
  Copy,
  Clock,
  ShieldAlert,
  Send,
  Building,
} from 'lucide-react';

interface ContactModalProps {
  room: Room;
  isOpen: boolean;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ room, isOpen, onClose }) => {
  const { showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'contact' | 'zalo' | 'schedule'>('contact');
  const [copied, setCopied] = useState(false);

  // Schedule appointment state
  const [scheduled, setScheduled] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [tourDate, setTourDate] = useState('2026-10-15');
  const [timeSlot, setTimeSlot] = useState('14:30');
  const [notes, setNotes] = useState('');

  // Simulated Zalo message
  const [zaloMessage, setZaloMessage] = useState(
    `Chào ${room.landlord.name}, mình là sinh viên FPT xem thông tin phòng "${room.title}" trên nền tảng HolaStay. Mình muốn hỏi lịch xem phòng trực tiếp ạ!`
  );
  const [zaloSent, setZaloSent] = useState(false);

  if (!isOpen) return null;

  const handleCopyPhone = () => {
    navigator.clipboard?.writeText(room.landlord.phone);
    setCopied(true);
    showToast('Đã sao chép số điện thoại liên hệ', 'success');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName || !studentPhone) {
      showToast('Vui lòng điền họ tên và số điện thoại liên hệ', 'warning');
      return;
    }
    setScheduled(true);
    showToast('Đặt lịch hẹn xem phòng thành công! (Mô phỏng Demo)', 'success');
  };

  const handleSendZalo = (e: React.FormEvent) => {
    e.preventDefault();
    setZaloSent(true);
    showToast('Tin nhắn đã được gửi tới chủ trọ qua kênh HolaStay Demo!', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#FFF8EC] rounded-2xl shadow-2xl border border-[#ECCB9D] max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-[#24150D] to-[#1B0F09] text-[#FFF8EC] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-terracotta/25 text-warm-orange flex items-center justify-center border border-terracotta/40">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#FFF8EC]">Liên hệ xem phòng</h3>
              <p className="text-xs text-[#D9C1A5] line-clamp-1">{room.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#D9C1A5] hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Demo Safe Warning & Meeting Minutes Commitment */}
        <div className="bg-amber-50/80 border-b border-amber-200/80 px-4 py-2 text-[11px] text-amber-900 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-warm-orange shrink-0" />
          <span>
            <strong>Cam kết an toàn HolaStay:</strong> Nền tảng <strong>không nhận cọc hộ</strong> để phòng tránh lừa đảo. Bạn xem phòng thực tế và ký hợp đồng trực tiếp với chủ trọ.
          </span>
        </div>

        {/* Zalo OA 15 min response banner */}
        <div className="bg-[#F5DDB9]/40 border-b border-[#ECCB9D] px-4 py-2 text-[11px] text-[#382619] flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-medium">
            <Clock className="w-3.5 h-3.5 text-olive shrink-0" />
            <span>Zalo OA phản hồi trong 15 phút (8h–22h): Tư vấn 3 phòng chuẩn gu & xếp xem cả 3 trong một buổi!</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#ECCB9D] bg-[#F5DDB9]/30 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('contact')}
            className={`flex-1 py-3 px-2 flex items-center justify-center gap-1.5 transition-colors border-b-2 ${
              activeTab === 'contact'
                ? 'border-terracotta text-terracotta bg-[#FFF8EC]'
                : 'border-transparent text-[#7A604D] hover:text-[#382619]'
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Gọi / Hotline</span>
          </button>
          <button
            onClick={() => setActiveTab('zalo')}
            className={`flex-1 py-3 px-2 flex items-center justify-center gap-1.5 transition-colors border-b-2 ${
              activeTab === 'zalo'
                ? 'border-terracotta text-terracotta bg-[#FFF8EC]'
                : 'border-transparent text-[#7A604D] hover:text-[#382619]'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Nhắn Zalo Demo</span>
          </button>
          <button
            onClick={() => setActiveTab('schedule')}
            className={`flex-1 py-3 px-2 flex items-center justify-center gap-1.5 transition-colors border-b-2 ${
              activeTab === 'schedule'
                ? 'border-terracotta text-terracotta bg-[#FFF8EC]'
                : 'border-transparent text-[#7A604D] hover:text-[#382619]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Đặt lịch hẹn</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* TAB 1: PHONE CONTACT */}
          {activeTab === 'contact' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#F5DDB9]/30 rounded-xl border border-[#ECCB9D] text-center space-y-2">
                <span className="text-xs text-[#7A604D]">Người liên hệ / Chủ quản lý tòa nhà</span>
                <p className="text-lg font-bold text-[#382619]">{room.landlord.name}</p>
                <div className="inline-flex items-center gap-1.5 text-xs text-olive bg-[#606439]/10 px-2.5 py-1 rounded-full border border-olive/30 font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{room.landlord.responseSpeed}</span>
                </div>
              </div>

              <div className="p-4 bg-[#F5DDB9]/40 rounded-xl border border-[#ECCB9D] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#382619] font-semibold">Số điện thoại chủ trọ:</span>
                  <span className="text-sm font-mono font-bold text-[#382619] bg-[#FFF8EC] px-2.5 py-0.5 rounded border border-[#ECCB9D]">
                    {room.landlord.phone}
                  </span>
                </div>
                <button
                  onClick={handleCopyPhone}
                  className="w-full flex items-center justify-center gap-2 bg-terracotta hover:bg-[#7D3206] text-white font-medium py-2.5 rounded-xl text-xs transition-colors shadow-sm"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Đã sao chép vào bộ nhớ tạm!' : 'Sao chép số điện thoại'}</span>
                </button>
              </div>

              <div className="text-xs text-[#7A604D] space-y-1 bg-[#F5DDB9]/20 p-3 rounded-lg border border-[#ECCB9D]">
                <p className="font-semibold text-[#382619]">Mẹo nhỏ khi gọi cho chủ nhà:</p>
                <ul className="list-disc list-inside space-y-0.5 text-[#5C4533]">
                  <li>Xác nhận mã phòng: <strong>{room.id}</strong></li>
                  <li>Hỏi giờ xem phòng thuận tiện trong ngày</li>
                  <li>Nhắc chủ nhà rằng bạn liên hệ từ nền tảng HolaStay để nhận đúng mức giá niêm yết</li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 2: SIMULATED ZALO CHAT */}
          {activeTab === 'zalo' && (
            <div className="space-y-4">
              {zaloSent ? (
                <div className="p-6 text-center space-y-3 bg-[#606439]/10 rounded-xl border border-olive/30">
                  <CheckCircle2 className="w-12 h-12 text-olive mx-auto" />
                  <h4 className="font-bold text-[#382619] text-base">Tin nhắn mô phỏng đã gửi thành công!</h4>
                  <p className="text-xs text-[#5C4533] max-w-sm mx-auto">
                    Trong ứng dụng thực tế, nút này sẽ chuyển tiếp trực tiếp vào ứng dụng Zalo của chủ nhà với nội dung đã soạn sẵn.
                  </p>
                  <button
                    onClick={() => setZaloSent(false)}
                    className="text-xs text-terracotta font-semibold underline"
                  >
                    Soạn tin nhắn khác
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSendZalo} className="space-y-3">
                  <div className="p-3 bg-[#F5DDB9]/40 rounded-xl border border-[#ECCB9D] text-xs text-[#382619] flex items-center justify-between">
                    <span>Zalo Chủ nhà: <strong>{room.landlord.name}</strong></span>
                    <span className="text-[11px] font-mono bg-[#FFF8EC] px-2 py-0.5 rounded border border-[#ECCB9D] text-[#382619]">
                      ID: {room.landlord.zaloPhone || room.landlord.phone}
                    </span>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#382619] block mb-1">
                      Tin nhắn mẫu soạn sẵn:
                    </label>
                    <textarea
                      rows={4}
                      value={zaloMessage}
                      onChange={e => setZaloMessage(e.target.value)}
                      className="w-full text-xs p-3 border border-[#ECCB9D] bg-white rounded-xl focus:ring-2 focus:ring-terracotta focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-olive hover:bg-[#4E522E] text-white font-medium py-2.5 rounded-xl text-xs transition-colors shadow-sm"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Gửi tin nhắn mẫu qua Zalo (Mô phỏng)</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 3: SCHEDULE APPOINTMENT */}
          {activeTab === 'schedule' && (
            <div>
              {scheduled ? (
                <div className="p-6 text-center space-y-3 bg-[#606439]/10 rounded-xl border border-olive/30">
                  <CheckCircle2 className="w-12 h-12 text-olive mx-auto" />
                  <h4 className="font-bold text-[#382619] text-base">Đã ghi nhận lịch hẹn xem phòng!</h4>
                  <div className="text-xs text-[#382619] space-y-1 bg-[#FFF8EC] p-3 rounded-lg border border-[#ECCB9D] text-left max-w-xs mx-auto">
                    <p><strong>Người hẹn:</strong> {studentName} ({studentPhone})</p>
                    <p><strong>Thời gian:</strong> {timeSlot} ngày {tourDate}</p>
                    <p><strong>Địa chỉ:</strong> {room.address}</p>
                  </div>
                  <p className="text-[11px] text-[#7A604D]">
                    HolaStay sẽ gửi tin nhắn nhắc lịch hẹn trước 1 tiếng.
                  </p>
                  <button
                    onClick={() => setScheduled(false)}
                    className="text-xs text-terracotta font-semibold underline mt-2"
                  >
                    Đặt lịch khác
                  </button>
                </div>
              ) : (
                <form onSubmit={handleScheduleSubmit} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-[#382619] block mb-1">
                        Họ và tên bạn *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Nguyễn Văn A"
                        value={studentName}
                        onChange={e => setStudentName(e.target.value)}
                        className="w-full text-xs p-2.5 border border-[#ECCB9D] bg-white rounded-lg focus:ring-2 focus:ring-terracotta focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#382619] block mb-1">
                        Số điện thoại *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="0912xxxxxx"
                        value={studentPhone}
                        onChange={e => setStudentPhone(e.target.value)}
                        className="w-full text-xs p-2.5 border border-[#ECCB9D] bg-white rounded-lg focus:ring-2 focus:ring-terracotta focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-[#382619] block mb-1">
                        Ngày xem phòng
                      </label>
                      <input
                        type="date"
                        value={tourDate}
                        onChange={e => setTourDate(e.target.value)}
                        className="w-full text-xs p-2.5 border border-[#ECCB9D] bg-white rounded-lg focus:ring-2 focus:ring-terracotta focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#382619] block mb-1">
                        Khung giờ
                      </label>
                      <select
                        value={timeSlot}
                        onChange={e => setTimeSlot(e.target.value)}
                        className="w-full text-xs p-2.5 border border-[#ECCB9D] rounded-lg focus:ring-2 focus:ring-terracotta focus:outline-none bg-white"
                      >
                        <option value="09:00">09:00 Sáng</option>
                        <option value="11:30">11:30 Trưa (Sau giờ học)</option>
                        <option value="14:30">14:30 Chiều</option>
                        <option value="17:30">17:30 Chiều tối</option>
                        <option value="19:00">19:00 Tối</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#382619] block mb-1">
                      Ghi chú thêm cho chủ trọ (tùy chọn)
                    </label>
                    <input
                      type="text"
                      placeholder="VD: Mình là sinh viên FPT K20 muốn xem phòng cùng bạn cùng phòng..."
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      className="w-full text-xs p-2.5 border border-[#ECCB9D] bg-white rounded-lg focus:ring-2 focus:ring-terracotta focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-terracotta hover:bg-[#7D3206] text-white font-medium py-2.5 rounded-xl text-xs transition-colors shadow-sm"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Xác nhận đặt lịch xem phòng</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#F5DDB9]/30 border-t border-[#ECCB9D] text-center">
          <button
            onClick={onClose}
            className="text-xs text-[#7A604D] hover:text-[#382619] font-medium py-1 px-4"
          >
            Đóng cửa sổ
          </button>
        </div>
      </div>
    </div>
  );
};
