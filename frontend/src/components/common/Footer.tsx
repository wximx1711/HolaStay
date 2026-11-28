import React from 'react';
import { Link } from 'react-router-dom';
import { HolaStayLogo } from './HolaStayLogo';
import { CheckCircle2, ShieldCheck, Heart, Sparkles, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#1D120B] text-[#FFF8EC] pt-16 pb-12 border-t border-[#3E2718]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Col 1 & 2: Brand & Purpose */}
          <div className="lg:col-span-2 space-y-4">
            <HolaStayLogo size="lg" variant="white" />
            <p className="text-[#DACDBD] text-xs leading-relaxed max-w-sm">
              Nền tảng tìm trọ đã xác thực tận nơi dành cho sinh viên Đại học FPT và Đại học Quốc gia Hà Nội (VNU-Hola) tại Hòa Lạc.
              Minh bạch tổng chi phí thực tế hàng tháng trước khi bạn phải mất công đi xem phòng.
            </p>

            <div className="pt-2 flex flex-col gap-2 text-xs text-[#BEAC99]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#E87916] shrink-0" />
                <span>Đề án Khởi nghiệp EXE101 • MKT1923 • ĐH FPT Hòa Lạc</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#E87916] shrink-0" />
                <span>Dựa trên khảo sát 141 sinh viên & 18 phỏng vấn sâu</span>
              </div>
            </div>
          </div>

          {/* Col 3: 3 Core Pillars */}
          <div>
            <h2 className="text-[#FFF8EC] text-xs font-bold uppercase tracking-wider mb-4">
              3 Trụ Cột Cốt Lõi
            </h2>
            <ul className="space-y-2.5 text-xs text-[#DACDBD]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#606439] shrink-0 mt-0.5" />
                <span><strong>Xác thực tận nơi:</strong> Đo đạc laser, chụp ảnh thật, kiểm tra đồng hồ</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#E87916] shrink-0 mt-0.5" />
                <span><strong>HolaCost:</strong> Một con số tổng chi phí điện, nước, wifi rõ ràng</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#963C08] shrink-0 mt-0.5" />
                <span><strong>HolaMove:</strong> Chuyển trọ trọn gói có bê vác tận phòng</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Key Locations */}
          <div>
            <h2 className="text-[#FFF8EC] text-xs font-bold uppercase tracking-wider mb-4">
              Khu Vực Phủ Sóng
            </h2>
            <ul className="space-y-2 text-xs text-[#DACDBD]">
              <li>
                <Link to="/rooms?area=Tân Xã" className="hover:text-[#E87916] flex items-center gap-1.5 transition-colors">
                  <MapPin className="w-3 h-3 text-[#E87916]" />
                  <span>Xã Tân Xã (Cách FPT 0.5 - 1.8km)</span>
                </Link>
              </li>
              <li>
                <Link to="/rooms?area=Thạch Hòa" className="hover:text-[#E87916] flex items-center gap-1.5 transition-colors">
                  <MapPin className="w-3 h-3 text-[#E87916]" />
                  <span>Xã Thạch Hòa & TĐC Bắc Phú Cát</span>
                </Link>
              </li>
              <li>
                <Link to="/rooms?area=Bình Yên" className="hover:text-[#E87916] flex items-center gap-1.5 transition-colors">
                  <MapPin className="w-3 h-3 text-[#E87916]" />
                  <span>Xã Bình Yên & TĐC Bình Yên</span>
                </Link>
              </li>
              <li>
                <Link to="/rooms?area=Hạ Bằng" className="hover:text-[#E87916] flex items-center gap-1.5 transition-colors">
                  <MapPin className="w-3 h-3 text-[#E87916]" />
                  <span>Xã Hạ Bằng & Khu Công Nghệ Cao</span>
                </Link>
              </li>
              <li>
                <Link to="/rooms?area=Phú Cát" className="hover:text-[#E87916] flex items-center gap-1.5 transition-colors">
                  <MapPin className="w-3 h-3 text-[#E87916]" />
                  <span>Khu giáp ranh Phú Cát</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Team & Links */}
          <div>
            <h2 className="text-[#FFF8EC] text-xs font-bold uppercase tracking-wider mb-4">
              Nhóm Đề Án (Nhóm 3)
            </h2>
            <div className="text-xs text-[#DACDBD] space-y-1.5">
              <p>Hoàng Thị Mai Anh (CEO)</p>
              <p>Phùng Đình Phú (CTO)</p>
              <p>Nguyễn Phồn Hiếu (UI/UX)</p>
              <p>Hồ Tuấn Minh (CMO)</p>
              <p>Lê Văn Phát (CFO)</p>
              <p>Chu Văn Luận (Backend)</p>
              <p className="pt-1 text-[#E87916] font-semibold">GVHD: Cô Đinh Hà My</p>
            </div>
          </div>
        </div>

        {/* Disclaimer & Bottom Bar */}
        <div className="pt-8 border-t border-[#3E2718] text-center sm:flex sm:justify-between sm:items-center text-xs text-[#BEAC99]">
          <p>
            © 2026 HolaStay (F-Stay) Project. Phiên bản mô phỏng MVP dành cho Hội đồng đánh giá EXE101.
          </p>
          <div className="flex items-center justify-center gap-1 mt-4 sm:mt-0">
            <span>Thiết kế vì sinh viên FPT & VNU Hòa Lạc với</span>
            <Heart className="w-3.5 h-3.5 text-[#E87916] fill-[#E87916] inline" />
          </div>
        </div>
      </div>
    </footer>
  );
};
