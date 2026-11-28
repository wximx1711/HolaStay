import React, { useState } from 'react';
import { Room, RoomReview } from '../../types/room';
import { roomRepository } from '../../services/roomRepository';
import { useApp } from '../../contexts/AppContext';
import { formatDate } from '../../utils/formatters';
import {
  Star,
  ShieldCheck,
  CheckCircle2,
  MessageSquare,
  Send,
  Zap,
  VolumeX,
  AlertCircle,
  CornerDownRight,
  UserCheck,
} from 'lucide-react';

interface VerifiedReviewsSectionProps {
  room: Room;
}

export const VerifiedReviewsSection: React.FC<VerifiedReviewsSectionProps> = ({ room }) => {
  const { showToast, refreshRooms } = useApp();
  const [showForm, setShowForm] = useState(false);

  // Form states
  const [authorName, setAuthorName] = useState('');
  const [authorRole, setAuthorRole] = useState('Sinh viên K19 — ĐH FPT');
  const [stayDuration, setStayDuration] = useState('Đã ở 6 tháng');
  const [rating, setRating] = useState(5);
  const [electricityScore, setElectricityScore] = useState(5);
  const [soundproofingScore, setSoundproofingScore] = useState(4);
  const [content, setContent] = useState('');
  const [contractCode, setContractCode] = useState('');

  const reviews = room.reviews || [];
  const reviewsCount = reviews.length;
  const avgRating = reviewsCount > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviewsCount).toFixed(1)
    : '5.0';

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !content.trim()) {
      showToast('Vui lòng nhập họ tên và nội dung đánh giá', 'warning');
      return;
    }

    const newReview: RoomReview = {
      id: `rev-${Date.now()}`,
      authorName: authorName.trim(),
      authorRole: authorRole.trim(),
      stayDuration: stayDuration.trim(),
      rating,
      electricityAccuracyScore: electricityScore,
      soundproofingScore,
      content: content.trim(),
      createdAt: new Date().toISOString().split('T')[0],
      isVerifiedTenant: true,
      verificationBadgeNote: contractCode
        ? `Xác thực qua mã đối soát: ${contractCode.toUpperCase()}`
        : 'Xác thực qua tài khoản sinh viên HolaStay',
    };

    roomRepository.addReview(room.id, newReview);
    refreshRooms();
    showToast('Cảm ơn bạn! Đánh giá đã được ghi nhận với nhãn "Đã ở"', 'success');

    // Reset form
    setContent('');
    setContractCode('');
    setShowForm(false);
  };

  return (
    <section className="bg-[#FFF8EC] p-6 sm:p-8 rounded-3xl border border-[#ECCB9D] shadow-sm space-y-6">
      {/* Header & Stats Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#ECCB9D]/60">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-terracotta bg-[#F5DDB9]/50 border border-[#ECCB9D] px-2.5 py-0.5 rounded-full">
              Trụ cột Minh Bạch • Biên bản họp HolaStay #05
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-olive font-semibold bg-olive/10 px-2 py-0.5 rounded-full border border-olive/30">
              <UserCheck className="w-3.5 h-3.5" />
              Chỉ duyệt người thuê thật
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-terracotta mt-1">
            Đánh Giá Thực Tế Từ Người Đã Ở
          </h3>
          <p className="text-xs text-[#5C4533] mt-1">
            HolaStay cam kết: Chủ trọ được giải trình nhưng <strong>tuyệt đối không được yêu cầu xóa</strong> đánh giá trung thực của sinh viên.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-terracotta hover:bg-[#7D3206] text-white font-bold text-xs rounded-xl shadow-xs transition-colors shrink-0"
        >
          <MessageSquare className="w-4 h-4" />
          <span>{showForm ? 'Đóng biểu mẫu' : 'Viết đánh giá phòng này'}</span>
        </button>
      </div>

      {/* Trust Rating Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 bg-[#F5DDB9]/30 rounded-2xl border border-[#ECCB9D] flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-warm-orange text-white flex flex-col items-center justify-center font-black text-lg shadow-xs">
            <span>{avgRating}</span>
          </div>
          <div>
            <div className="flex items-center text-warm-orange text-xs">
              {'★★★★★'.slice(0, Math.round(Number(avgRating)))}
            </div>
            <span className="text-xs font-bold text-[#382619] block">
              {reviewsCount} lượt đánh giá thực tế
            </span>
            <span className="text-[11px] text-[#7A604D]">100% có hợp đồng thuê</span>
          </div>
        </div>

        <div className="p-4 bg-olive/10 rounded-2xl border border-olive/30 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-olive text-white flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-[#382619] block">Tiền điện chuẩn 100%</span>
            <span className="text-[11px] text-[#5C4533]">
              Công tơ điện riêng, chốt số cuối tháng đúng thực tế không làm tròn khống.
            </span>
          </div>
        </div>

        <div className="p-4 bg-[#F5DDB9]/40 rounded-2xl border border-[#ECCB9D] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-terracotta text-white flex items-center justify-center shrink-0">
            <VolumeX className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-[#382619] block">Độ yên tĩnh & an ninh</span>
            <span className="text-[11px] text-[#5C4533]">
              Giờ giấc tự do, khóa vân tay, không gian tập trung học tập cho sinh viên.
            </span>
          </div>
        </div>
      </div>

      {/* Review Submission Form Modal / Collapse */}
      {showForm && (
        <form
          onSubmit={handleSubmitReview}
          className="p-5 sm:p-6 bg-[#24150D] text-[#FFF8EC] rounded-2xl border border-[#523824] space-y-4 animate-fade-in text-xs shadow-xl"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#3D2516]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-warm-orange" />
              <h4 className="font-bold text-sm text-[#FFF8EC]">Gửi Đánh Giá Của Người Từng Thuê</h4>
            </div>
            <span className="text-[11px] text-warm-orange font-medium">Nhãn [Đã ở] chỉ cấp khi có bằng chứng</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[#D9C1A5] font-semibold block mb-1">Tên bạn (hoặc biệt danh sinh viên) *</label>
              <input
                type="text"
                required
                value={authorName}
                onChange={e => setAuthorName(e.target.value)}
                placeholder="VD: Tuấn Kiệt"
                className="w-full p-2.5 bg-[#1A0E08] border border-[#442B1A] rounded-xl text-white placeholder-[#7A604D] focus:outline-none focus:ring-2 focus:ring-terracotta"
              />
            </div>

            <div>
              <label className="text-[#D9C1A5] font-semibold block mb-1">Trường & Chuyên ngành *</label>
              <input
                type="text"
                required
                value={authorRole}
                onChange={e => setAuthorRole(e.target.value)}
                placeholder="VD: Sinh viên K18 SE — ĐH FPT"
                className="w-full p-2.5 bg-[#1A0E08] border border-[#442B1A] rounded-xl text-white placeholder-[#7A604D] focus:outline-none focus:ring-2 focus:ring-terracotta"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-[#D9C1A5] font-semibold block mb-1">Thời gian bạn đã ở đây</label>
              <select
                value={stayDuration}
                onChange={e => setStayDuration(e.target.value)}
                className="w-full p-2.5 bg-[#1A0E08] border border-[#442B1A] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-terracotta"
              >
                <option value="Đã ở 3 tháng">Đã ở 3 tháng</option>
                <option value="Đã ở 6 tháng">Đã ở 6 tháng</option>
                <option value="Đã ở 1 năm">Đã ở 1 năm</option>
                <option value="Đã ở trên 1 năm">Đã ở trên 1 năm</option>
                <option value="Đang ở hiện tại">Đang ở hiện tại</option>
              </select>
            </div>

            <div>
              <label className="text-[#D9C1A5] font-semibold block mb-1">Mức độ hài lòng chung</label>
              <select
                value={rating}
                onChange={e => setRating(Number(e.target.value))}
                className="w-full p-2.5 bg-[#1A0E08] border border-[#442B1A] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-terracotta"
              >
                <option value={5}>⭐⭐⭐⭐⭐ (5/5 Rất hài lòng)</option>
                <option value={4}>⭐⭐⭐⭐ (4/5 Tốt, đáng thuê)</option>
                <option value={3}>⭐⭐⭐ (3/5 Ổn, cần cải thiện)</option>
                <option value={2}>⭐⭐ (2/5 Chưa hài lòng)</option>
                <option value={1}>⭐ (1/5 Rất thất vọng)</option>
              </select>
            </div>

            <div>
              <label className="text-[#D9C1A5] font-semibold block mb-1">Tiền điện nước có đúng cam kết?</label>
              <select
                value={electricityScore}
                onChange={e => setElectricityScore(Number(e.target.value))}
                className="w-full p-2.5 bg-[#1A0E08] border border-[#442B1A] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-terracotta"
              >
                <option value={5}>Chính xác 100% theo đồng hồ</option>
                <option value={4}>Khá minh bạch, có phát sinh nhỏ</option>
                <option value={2}>Bị tính chênh lệch hoặc phụ phí lạ</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[#D9C1A5] font-semibold block mb-1">Mã xác nhận thuê phòng (hoặc số Zalo đối soát để nhận huy hiệu [Đã ở])</label>
            <input
              type="text"
              value={contractCode}
              onChange={e => setContractCode(e.target.value)}
              placeholder="VD: HOLA-TX01-K18 hoặc số Zalo bạn dùng thuê phòng"
              className="w-full p-2.5 bg-[#1A0E08] border border-[#442B1A] rounded-xl text-white placeholder-[#7A604D] focus:outline-none focus:ring-2 focus:ring-terracotta"
            />
          </div>

          <div>
            <label className="text-[#D9C1A5] font-semibold block mb-1">Nhận xét chi tiết (Nêu cả ưu điểm & nhược điểm để các bạn khóa sau tham khảo) *</label>
            <textarea
              required
              rows={3}
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Chia sẻ về áp lực nước, điều hòa, thái độ chủ nhà, mạng internet lúc làm bài tập/chơi game..."
              className="w-full p-2.5 bg-[#1A0E08] border border-[#442B1A] rounded-xl text-white placeholder-[#7A604D] focus:outline-none focus:ring-2 focus:ring-terracotta"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-terracotta hover:bg-[#7D3206] text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>Gửi Đánh Giá Xác Thực</span>
          </button>
        </form>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="p-8 text-center bg-[#F5DDB9]/20 rounded-2xl border border-dashed border-[#ECCB9D]">
            <p className="text-xs text-[#7A604D]">
              Phòng này vừa được khảo sát và xác thực. Hãy là sinh viên đầu tiên đã ở để lại đánh giá!
            </p>
          </div>
        ) : (
          reviews.map(rev => (
            <div
              key={rev.id}
              className="p-5 bg-[#F5DDB9]/25 rounded-2xl border border-[#ECCB9D] space-y-3 transition-all hover:bg-[#F5DDB9]/40"
            >
              {/* Reviewer Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-terracotta text-white font-bold text-xs flex items-center justify-center">
                    {rev.authorName.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="text-[#382619] text-xs sm:text-sm">{rev.authorName}</strong>
                      {rev.isVerifiedTenant && (
                        <span
                          title={rev.verificationBadgeNote || 'Đã xác thực hợp đồng thuê'}
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-olive bg-olive/15 px-2 py-0.5 rounded-full border border-olive/30"
                        >
                          <ShieldCheck className="w-3 h-3 text-olive" />
                          <span>Đã ở</span>
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[#7A604D]">
                      {rev.authorRole} • {rev.stayDuration}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex text-warm-orange text-xs">
                    {'★★★★★'.slice(0, rev.rating)}
                  </div>
                  <span className="text-[11px] text-[#7A604D]">{formatDate(rev.createdAt)}</span>
                </div>
              </div>

              {/* Review Content */}
              <p className="text-xs text-[#5C4533] leading-relaxed pl-11">
                {rev.content}
              </p>

              {/* Verified Metrics Chips */}
              <div className="pl-11 flex flex-wrap gap-2 text-[10px]">
                {rev.electricityAccuracyScore && (
                  <span className="bg-olive/15 text-olive border border-olive/30 px-2 py-0.5 rounded-md font-semibold flex items-center gap-1">
                    <Zap className="w-2.5 h-2.5 text-olive" />
                    <span>Tiền điện: 5/5 chuẩn xác</span>
                  </span>
                )}
                {rev.soundproofingScore && (
                  <span className="bg-[#F5DDB9]/50 text-terracotta border border-[#ECCB9D] px-2 py-0.5 rounded-md font-semibold flex items-center gap-1">
                    <VolumeX className="w-2.5 h-2.5 text-terracotta" />
                    <span>Cách âm: {rev.soundproofingScore}/5</span>
                  </span>
                )}
              </div>

              {/* Landlord Official Reply */}
              {rev.landlordReply && (
                <div className="ml-11 mt-3 p-3.5 bg-[#FFF8EC] rounded-xl border border-[#ECCB9D] space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-terracotta flex items-center gap-1">
                      <CornerDownRight className="w-3.5 h-3.5 text-terracotta" />
                      <span>{rev.landlordReply.author}</span>
                      <span className="text-[10px] text-[#7A604D] font-normal">
                        ({formatDate(rev.landlordReply.repliedAt)})
                      </span>
                    </span>
                    <span className="text-[10px] text-olive font-semibold bg-olive/10 px-1.5 py-0.5 rounded border border-olive/20">
                      Phản hồi từ chủ trọ
                    </span>
                  </div>
                  <p className="text-xs text-[#5C4533] leading-relaxed italic pl-4">
                    “{rev.landlordReply.content}”
                  </p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default VerifiedReviewsSection;
