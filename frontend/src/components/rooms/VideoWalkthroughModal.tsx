import React from 'react';
import { X, PlayCircle, ShieldCheck, Film } from 'lucide-react';

interface VideoWalkthroughModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl?: string;
  roomTitle: string;
  verifiedAt: string;
}

export const VideoWalkthroughModal: React.FC<VideoWalkthroughModalProps> = ({
  isOpen,
  onClose,
  videoUrl,
  roomTitle,
  verifiedAt,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-[#24150D] border border-[#523824] rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#3D2516] flex items-center justify-between text-[#FFF8EC]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-terracotta/25 text-warm-orange flex items-center justify-center border border-terracotta/40">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm sm:text-base text-[#FFF8EC]">Video Quay Thật Tại Phòng</h3>
                <span className="text-[10px] font-semibold bg-olive/20 text-[#8EB855] border border-olive/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Quay ngày {verifiedAt}
                </span>
              </div>
              <p className="text-xs text-[#D9C1A5] line-clamp-1">{roomTitle}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#D9C1A5] hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Player Area */}
        <div className="relative bg-black aspect-video flex items-center justify-center">
          {videoUrl ? (
            <video
              src={videoUrl}
              controls
              autoPlay
              className="w-full h-full object-contain"
            >
              Trình duyệt không hỗ trợ thẻ video.
            </video>
          ) : (
            <div className="text-center p-8 space-y-2 text-[#A68A72]">
              <PlayCircle className="w-12 h-12 mx-auto text-[#6F4E37]" />
              <p className="text-xs">Đang xử lý video quay phòng thực tế từ đội khảo sát HolaStay</p>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-4 bg-[#1A0E08] text-xs text-[#A68A72] flex items-center justify-between border-t border-[#3D2516]">
          <span>Cam kết: Video không sử dụng filter bóp góc kính rộng giả tạo không gian.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-terracotta hover:bg-[#7D3206] text-white font-medium text-xs transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoWalkthroughModal;
