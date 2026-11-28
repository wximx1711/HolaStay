import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { HolaSearchHero } from '../components/search/HolaSearchHero';
import { HolaCard } from '../components/rooms/HolaCard';
import {
  ShieldCheck,
  Calculator,
  Truck,
  MapPin,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { rooms, updateFilter } = useApp();

  const publicRooms = rooms.filter(r => r.isVisible);
  const featuredRooms = publicRooms.slice(0, 6);

  const areas = [
    {
      name: 'Tân Xã',
      distance: '0.5 – 1.8 km',
      desc: 'Ven hồ mát mẻ, xóm Chùa, Kim Bông. Gần cổng trường nhất.',
      img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',
      count: publicRooms.filter(r => r.area === 'Tân Xã').length,
    },
    {
      name: 'Thạch Hòa',
      distance: '0.9 – 2.2 km',
      desc: 'Tái định cư Bắc Phú Cát đường ô tô rộng, ngã ba Hòa Lạc.',
      img: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=600&q=80',
      count: publicRooms.filter(r => r.area === 'Thạch Hòa').length,
    },
    {
      name: 'Bình Yên',
      distance: '1.8 – 3.2 km',
      desc: 'TĐC Bình Yên, Phúc Đức. Chung cư mini cao cấp & phòng giá mềm.',
      img: 'https://images.unsplash.com/photo-1501183638710-841dd1904471?auto=format&fit=crop&w=600&q=80',
      count: publicRooms.filter(r => r.area === 'Bình Yên').length,
    },
    {
      name: 'Hạ Bằng',
      distance: '2.5 – 3.8 km',
      desc: 'Khu công nghệ cao, yên tĩnh tuyệt đối cho sinh viên lập trình.',
      img: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=600&q=80',
      count: publicRooms.filter(r => r.area === 'Hạ Bằng').length,
    },
  ];

  return (
    <div className="space-y-20 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-20 overflow-hidden bg-gradient-to-b from-[#24150D] via-[#1D120B] to-[#150C07] text-[#FFF8EC]">
        {/* Subtle background glow circles */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-warm-orange/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-10 right-10 w-96 h-96 bg-terracotta/20 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Tagline Pill */}
          <div className="flex justify-center mb-6">
            <span className="inline-flex items-center gap-2 bg-terracotta/20 border border-terracotta/40 text-warm-orange px-4 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md">
              <ShieldCheck className="w-4 h-4 text-warm-orange" />
              <span>Nền tảng tìm trọ đã xác thực tận nơi • Sinh viên FPT Hòa Lạc</span>
            </span>
          </div>

          {/* Main Headline */}
          <div className="text-center max-w-4xl mx-auto space-y-4">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15] text-[#FFF8EC]">
              Tìm trọ rõ ràng, <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFA756] via-warm-orange to-terracotta">
                sống ở Hòa Lạc dễ dàng.
              </span>
            </h1>

            <p className="text-sm sm:text-lg text-[#D9C1A5] font-normal max-w-2xl mx-auto leading-relaxed">
              Biết chính xác mình sẽ ở phòng nào và trả bao nhiêu mỗi tháng —{' '}
              <strong className="text-warm-orange font-semibold">trước khi mất một buổi đi xem phòng</strong>.
              Không ảnh ảo, không phát sinh chi phí điện nước bất ngờ.
            </p>
          </div>

          {/* Prominent Search Component */}
          <div className="mt-10 max-w-5xl mx-auto">
            <HolaSearchHero />
          </div>

          {/* Hero Trust Micro-Stats */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-center border-t border-[#3D2516] pt-8">
            <div className="p-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-warm-orange block">100%</span>
              <span className="text-xs text-[#A68A72]">Ảnh chụp đo laser thực tế</span>
            </div>
            <div className="p-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#FFA756] block">HolaCost™</span>
              <span className="text-xs text-[#A68A72]">Minh bạch điện nước từ đầu</span>
            </div>
            <div className="p-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-warm-orange block">141</span>
              <span className="text-xs text-[#A68A72]">Khảo sát sinh viên FPTU</span>
            </div>
            <div className="p-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#FFA756] block">0 VNĐ</span>
              <span className="text-xs text-[#A68A72]">Miễn phí hoàn toàn cho người thuê</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THREE PILLARS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-terracotta bg-[#F5DDB9]/50 border border-[#ECCB9D] px-3 py-1 rounded-full">
            Đột Phá Khác Biệt
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-terracotta mt-3 tracking-tight">
            Ba Trụ Cột Định Hình HolaStay
          </h2>
          <p className="text-[#5C4533] text-sm mt-2">
            Không phải danh sách tính năng viển vông — mỗi trụ cột được chọn vì giải đúng một con số đau trong khảo sát thực tế.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Pillar 1 */}
          <div className="bg-[#FFF8EC] p-7 rounded-3xl border border-[#ECCB9D] shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-terracotta/15 text-terracotta flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold text-terracotta uppercase tracking-wider">Trụ Cột 01</span>
                <span className="text-[10px] bg-[#F5DDB9]/60 text-[#382619] px-2 py-0.5 rounded-full font-semibold">4.18 / 5 Sao</span>
              </div>
              <h3 className="text-lg font-bold text-[#382619] mb-2">Phòng đã xác thực tận nơi</h3>
              <p className="text-[#5C4533] text-xs leading-relaxed">
                Người của HolaStay đến tận nơi chụp ảnh thật, đo đạc laser, kiểm tra công tơ điện và áp lực nước. Không còn nỗi sợ "trên mạng ảnh biệt thự, đến nơi phòng chuồng lợn".
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#ECCB9D]/60 text-[11px] text-terracotta font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-terracotta shrink-0" />
              <span>Giải quyết nỗi đau 45.4% phòng khác ảnh đăng</span>
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="bg-[#FFF8EC] p-7 rounded-3xl border border-warm-orange/40 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-warm-orange text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
              Signature
            </div>
            <div>
              <div className="w-12 h-12 rounded-2xl bg-terracotta text-white flex items-center justify-center mb-5 group-hover:scale-110 transition-transform shadow-md">
                <Calculator className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold text-terracotta uppercase tracking-wider">Trụ Cột 02</span>
                <span className="text-[10px] bg-warm-orange/15 text-warm-orange px-2 py-0.5 rounded-full font-semibold">4.11 / 5 Sao</span>
              </div>
              <h3 className="text-lg font-bold text-[#382619] mb-2">Một con số đã gồm tất cả (HolaCost™)</h3>
              <p className="text-[#5C4533] text-xs leading-relaxed">
                Tiền phòng + Điện + Nước + Wifi + Dịch vụ + Gửi xe. Công thức minh bạch dựa trên biểu phí thật của chủ nhà. Biết trước tổng chi phí thực chi mỗi tháng.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#ECCB9D]/60 text-[11px] text-terracotta font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-terracotta shrink-0" />
              <span>Chấm dứt 50.4% trường hợp bị phát sinh chi phí ẩn</span>
            </div>
          </div>

          {/* Pillar 3 */}
          <div className="bg-[#FFF8EC] p-7 rounded-3xl border border-[#ECCB9D] shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-olive/15 text-olive flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Truck className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold text-olive uppercase tracking-wider">Trụ Cột 03</span>
                <span className="text-[10px] bg-olive/15 text-olive px-2 py-0.5 rounded-full font-semibold">92.2% Nhu cầu</span>
              </div>
              <h3 className="text-lg font-bold text-[#382619] mb-2">Trọn gói cả lần chuyển trọ (HolaMove)</h3>
              <p className="text-[#5C4533] text-xs leading-relaxed">
                Đóng gói, xe vận chuyển và khuân vác lên tận tầng cao — không chỉ chở đến cổng. Giúp bạn không còn phải tự vần tủ lạnh hay bàn học nặng nề.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#ECCB9D]/60 text-[11px] text-olive font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-olive shrink-0" />
              <span>Giải quyết việc mệt nhọc nhất khi đổi phòng</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. QUICK DISCOVERY BY AREA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#7A604D]">
              Vị trí quanh FPT Hòa Lạc
            </span>
            <h2 className="text-2xl font-extrabold text-terracotta mt-1 tracking-tight">
              Khám Phá Theo Khu Vực
            </h2>
          </div>
          <Link
            to="/rooms?map=true"
            className="text-xs font-bold text-terracotta hover:text-[#7D3206] flex items-center gap-1.5 bg-[#FFF8EC] px-3.5 py-2 rounded-xl border border-[#ECCB9D] transition-colors shadow-xs"
          >
            <MapPin className="w-3.5 h-3.5 text-warm-orange" />
            <span>Mở bản đồ toàn cảnh</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {areas.map(area => (
            <div
              key={area.name}
              onClick={() => updateFilter({ area: area.name })}
              className="group cursor-pointer bg-[#FFF8EC] rounded-2xl border border-[#ECCB9D] hover:border-warm-orange overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300"
            >
              <div className="h-36 overflow-hidden relative">
                <img
                  src={area.img}
                  alt={area.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                  <div>
                    <h3 className="font-bold text-base">{area.name}</h3>
                    <span className="text-[11px] text-[#FFA756] font-medium">Cách FPT {area.distance}</span>
                  </div>
                  <span className="bg-white/20 backdrop-blur-md text-[11px] font-bold px-2 py-0.5 rounded-full">
                    {area.count} phòng
                  </span>
                </div>
              </div>
              <div className="p-3.5">
                <p className="text-xs text-[#5C4533] line-clamp-2">{area.desc}</p>
                <div className="mt-2.5 flex items-center justify-between text-xs text-terracotta font-semibold group-hover:translate-x-1 transition-transform">
                  <span>Xem phòng khu này</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FEATURED VERIFIED ROOMS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-olive bg-olive/15 border border-olive/30 px-2.5 py-0.5 rounded-full">
                Kiểm định thực tế
              </span>
              <span className="text-xs text-[#7A604D]">• Cập nhật tháng 10/2026</span>
            </div>
            <h2 className="text-2xl font-extrabold text-terracotta mt-2 tracking-tight">
              Phòng Trọ Nổi Bật Đã Kiểm Tra
            </h2>
          </div>

          <Link
            to="/rooms"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-terracotta hover:underline"
          >
            <span>Xem tất cả {publicRooms.length} phòng</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredRooms.map(room => (
            <HolaCard key={room.id} room={room} />
          ))}
        </div>
      </section>

      {/* 5. EVIDENCE & RESEARCH SECTION */}
      <section className="bg-[#1D120B] text-[#FFF8EC] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-warm-orange bg-warm-orange/15 border border-warm-orange/30 px-3 py-1 rounded-full">
              Khảo sát đề án EXE101
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#FFF8EC] mt-3">
              Những Con Số Đau Khiến HolaStay Ra Đời
            </h2>
            <p className="text-[#D9C1A5] text-xs sm:text-sm mt-2">
              Thu thập từ 141 sinh viên FPT Hòa Lạc và 18 cuộc phỏng vấn sâu bán cấu trúc (28/09 – 03/10/2026).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#24150D] p-6 rounded-2xl border border-[#442B1A] space-y-3">
              <div className="text-3xl font-black text-rose-400">87.9%</div>
              <h3 className="font-bold text-base text-[#FFF8EC]">Đã gặp ít nhất một sự cố khi thuê trọ</h3>
              <p className="text-xs text-[#D9C1A5] leading-relaxed italic">
                “Trên Facebook thì ảnh phòng trọ rất là đẹp, mà sau khi mình đến thì không khác gì một cái chuồng lợn.”
              </p>
              <span className="text-[10px] text-[#A68A72] block pt-2 border-t border-[#442B1A]">
                — Trích phỏng vấn sâu sinh viên K18
              </span>
            </div>

            <div className="bg-[#24150D] p-6 rounded-2xl border border-[#442B1A] space-y-3">
              <div className="text-3xl font-black text-warm-orange">50.4%</div>
              <h3 className="font-bold text-base text-[#FFF8EC]">Bị phát sinh chi phí không báo trước</h3>
              <p className="text-xs text-[#D9C1A5] leading-relaxed italic">
                “Em đi theo cò môi giới và họ mập mờ trong thông tin tiền điện. Lúc hỏi thì một kiểu, lúc thuê lại kiểu khác.”
              </p>
              <span className="text-[10px] text-[#A68A72] block pt-2 border-t border-[#442B1A]">
                — Trích phỏng vấn sâu sinh viên K19
              </span>
            </div>

            <div className="bg-[#24150D] p-6 rounded-2xl border border-[#442B1A] space-y-3">
              <div className="text-3xl font-black text-[#8EB855]">92.2%</div>
              <h3 className="font-bold text-base text-[#FFF8EC]">Có nhu cầu trả tiền dịch vụ bê vác</h3>
              <p className="text-xs text-[#D9C1A5] leading-relaxed italic">
                “Chuyển trọ khâu khổ nhất là tủ lạnh và bàn học. Xe chở đến cổng mà không ai bê lên tầng 3 thì chịu chết.”
              </p>
              <span className="text-[10px] text-[#A68A72] block pt-2 border-t border-[#442B1A]">
                — Khảo sát định lượng n = 141
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#7A604D]">Quy Trình Trải Nghiệm</span>
          <h2 className="text-2xl font-extrabold text-terracotta mt-2">
            Tìm Phòng Đơn Giản Trong 4 Bước
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 bg-[#FFF8EC] rounded-2xl border border-[#ECCB9D] text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-[#F5DDB9]/60 text-terracotta font-bold text-lg flex items-center justify-center mx-auto border border-[#ECCB9D]">
              01
            </div>
            <h3 className="font-bold text-[#382619] text-sm">Lọc thông minh</h3>
            <p className="text-xs text-[#5C4533]">
              Chọn khu vực Tân Xã, Thạch Hòa, khoảng cách dưới 1km và ngân sách mong muốn.
            </p>
          </div>

          <div className="p-6 bg-[#FFF8EC] rounded-2xl border border-[#ECCB9D] text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-[#F5DDB9]/60 text-terracotta font-bold text-lg flex items-center justify-center mx-auto border border-[#ECCB9D]">
              02
            </div>
            <h3 className="font-bold text-[#382619] text-sm">Xem HolaCost™</h3>
            <p className="text-xs text-[#5C4533]">
              Kiểm tra bảng tổng chi phí đã gồm điện nước, gửi xe. Kéo thanh trượt điện để dự toán.
            </p>
          </div>

          <div className="p-6 bg-[#FFF8EC] rounded-2xl border border-[#ECCB9D] text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-[#F5DDB9]/60 text-terracotta font-bold text-lg flex items-center justify-center mx-auto border border-[#ECCB9D]">
              03
            </div>
            <h3 className="font-bold text-[#382619] text-sm">So sánh đối đầu</h3>
            <p className="text-xs text-[#5C4533]">
              Cho tối đa 3 phòng vào HolaCompare để xem chi phí, khoảng cách và trang bị nào hời hơn.
            </p>
          </div>

          <div className="p-6 bg-[#FFF8EC] rounded-2xl border border-[#ECCB9D] text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-[#F5DDB9]/60 text-terracotta font-bold text-lg flex items-center justify-center mx-auto border border-[#ECCB9D]">
              04
            </div>
            <h3 className="font-bold text-[#382619] text-sm">Liên hệ & Hẹn giờ</h3>
            <p className="text-xs text-[#5C4533]">
              Gọi hoặc nhắn Zalo trực tiếp chủ nhà, đặt lịch hẹn xem phòng với mã kiểm định HolaStay.
            </p>
          </div>
        </div>
      </section>

      {/* 7. HOLAMOVE CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[#2A170C] via-[#23140A] to-[#1D120B] text-[#FFF8EC] rounded-3xl p-8 sm:p-12 shadow-xl border border-warm-orange/40 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-xl">
            <div className="inline-flex items-center gap-1.5 bg-warm-orange/20 text-warm-orange px-3 py-1 rounded-full text-xs font-semibold border border-warm-orange/40">
              <Truck className="w-3.5 h-3.5" />
              <span>Dịch vụ độc quyền cho sinh viên Hòa Lạc</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#FFF8EC]">
              Đổi trọ không còn là ác mộng với HolaMove
            </h2>
            <p className="text-sm text-[#D9C1A5] leading-relaxed">
              Trọn gói đóng gói đồ đạc, xe tải nhỏ luồn lách ngõ Hòa Lạc và <strong>bê vác lên tận tầng cao</strong>.
              Đồng giá chỉ từ 250.000đ/chuyến cho sinh viên FPTU.
            </p>
          </div>

          <Link
            to="/moving-service"
            className="inline-flex items-center gap-2 bg-terracotta hover:bg-[#7D3206] text-white font-extrabold text-sm px-7 py-3.5 rounded-2xl shadow-lg transition-all shrink-0"
          >
            <span>Tìm Hiểu Dịch Vụ HolaMove</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
