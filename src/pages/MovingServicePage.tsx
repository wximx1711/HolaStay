import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import {
  Truck,
  ShieldCheck,
  CheckCircle2,
  Boxes,
  Users,
  Clock,
  MapPin,
  Calendar,
  Building,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

interface BulkyItem {
  id: string;
  name: string;
  extraCost: number;
  icon?: string;
}

const BULKY_ITEMS: BulkyItem[] = [
  { id: 'fridge_mini', name: 'Tủ lạnh mini (dưới 150L)', extraCost: 30000 },
  { id: 'fridge_large', name: 'Tủ lạnh 2 cánh (trên 150L)', extraCost: 60000 },
  { id: 'desk_chair', name: 'Bàn học & Ghế xoay / Gaming', extraCost: 30000 },
  { id: 'wardrobe', name: 'Tủ quần áo (vải hoặc nhựa/gỗ nhỏ)', extraCost: 40000 },
  { id: 'mattress', name: 'Đệm bông ép / lò xo', extraCost: 25000 },
  { id: 'fan_appliances', name: 'Quạt cây & đồ gia dụng bếp', extraCost: 15000 },
  { id: 'motorbike', name: 'Hỗ trợ dắt / chở kèm xe máy', extraCost: 50000 },
];

export const MovingServicePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { showToast } = useApp();

  const [selectedPackage, setSelectedPackage] = useState<'standard' | 'student' | 'vip'>('student');
  const [booked, setBooked] = useState(false);

  // Form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [school, setSchool] = useState('ĐH FPT Hòa Lạc');
  const [pickupAddr, setPickupAddr] = useState('KTX Dom E, ĐH FPT Hòa Lạc');
  const [destAddr, setDestAddr] = useState('Thôn Kim Bông, Xã Tân Xã');
  const [moveDate, setMoveDate] = useState('2026-10-20');
  const [moveTimeSlot, setMoveTimeSlot] = useState('09:00 - 11:00 (Sáng)');

  // Dynamic floor & belongings state for estimation
  const [pickupFloor, setPickupFloor] = useState<number>(1);
  const [pickupHasElevator, setPickupHasElevator] = useState<boolean>(true);
  const [destFloor, setDestFloor] = useState<number>(3);
  const [destHasElevator, setDestHasElevator] = useState<boolean>(false);
  const [selectedItems, setSelectedItems] = useState<string[]>(['fridge_mini', 'desk_chair']);
  const [additionalNotes, setAdditionalNotes] = useState('');

  // Auto-fill destination address from URL parameter if navigated from RoomDetailPage
  useEffect(() => {
    const dest = searchParams.get('dest');
    if (dest) {
      setDestAddr(decodeURIComponent(dest));
      showToast('Đã tự động điền địa chỉ phòng trọ bạn vừa xem', 'info');
    }
  }, [searchParams]);

  const packages = [
    {
      id: 'standard',
      name: 'Gói Tiết Kiệm (Chỉ Xe)',
      basePrice: 180000,
      priceLabel: '180.000đ',
      desc: 'Phù hợp bạn có bạn bè cùng phòng phụ bê vác, chỉ cần xe tải chuyên dụng luồn ngõ nhỏ',
      features: [
        'Xe tải nhỏ 500kg luồn lách ngõ Hòa Lạc',
        'Vận chuyển từ cổng trọ cũ đến cổng trọ mới',
        'Hỗ trợ chằng buộc đồ đạc cẩn thận',
        'Tặng 3 thùng carton tiêu chuẩn',
        'Thời gian linh hoạt theo ca học sinh viên',
      ],
      popular: false,
    },
    {
      id: 'student',
      name: 'Gói Sinh Viên HolaMove',
      basePrice: 250000,
      priceLabel: '250.000đ',
      desc: 'Bao gồm 2 CTV sinh viên bốc xếp tận phòng — 92.2% sinh viên FPT khảo sát lựa chọn',
      features: [
        'Xe tải nhỏ vào tận cổng ngõ sâu Tân Xã, Thạch Hòa',
        '2 CTV sinh viên bốc xếp 2 đầu lên tận phòng',
        'Bê vác đồ nặng cồng kềnh: Tủ lạnh, bàn ghế, đệm',
        'Tặng 5 thùng carton + cuộn băng dính đóng gói',
        'Bảo hiểm đền bù 100% nếu trầy xước, đổ vỡ',
      ],
      popular: true,
    },
    {
      id: 'vip',
      name: 'Gói Trọn Gói Thảnh Thơi',
      basePrice: 390000,
      priceLabel: '390.000đ',
      desc: 'HolaMove lo từ A đến Z: đóng gói, tháo lắp bàn ghế và sắp xếp đồ lên phòng mới',
      features: [
        'Nhân viên hỗ trợ đóng gói, bọc màng PE chống xước',
        'Tháo dỡ và lắp ráp lại bàn học, giá sách, giường',
        'Khuân vác tận phòng không giới hạn tầng lầu',
        'Cung cấp không giới hạn thùng carton & xốp nổ',
        'Vệ sinh cơ bản phòng trọ cũ trước khi bàn giao',
      ],
      popular: false,
    },
  ];

  const currentPkg = packages.find(p => p.id === selectedPackage) || packages[1];

  // Dynamic cost calculation
  const calculateEstimatedTotal = (): number => {
    let total = currentPkg.basePrice;

    // Bulky items adjustment (in standard and student packages)
    const bulkyCost = selectedItems.reduce((acc, itemId) => {
      const item = BULKY_ITEMS.find(i => i.id === itemId);
      return acc + (item ? item.extraCost : 0);
    }, 0);

    // Floor carrying adjustment if no elevator and stairs > 2
    let stairsCost = 0;
    if (selectedPackage === 'student') {
      if (!pickupHasElevator && pickupFloor > 2) {
        stairsCost += (pickupFloor - 2) * 20000;
      }
      if (!destHasElevator && destFloor > 2) {
        stairsCost += (destFloor - 2) * 20000;
      }
    }

    return total + bulkyCost + stairsCost;
  };

  const estimatedTotal = calculateEstimatedTotal();

  const handleToggleItem = (itemId: string) => {
    if (selectedItems.includes(itemId)) {
      setSelectedItems(selectedItems.filter(i => i !== itemId));
    } else {
      setSelectedItems([...selectedItems, itemId]);
    }
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone) {
      showToast('Vui lòng nhập họ tên và số điện thoại liên hệ', 'warning');
      return;
    }
    setBooked(true);
    showToast('Đã gửi yêu cầu đặt xe! Điều phối viên HolaMove sẽ liên hệ trong 15 phút', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16 pb-24">
      {/* 1. Header Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="inline-flex items-center gap-1.5 bg-[#FFF8EC] border border-[#ECCB9D] text-terracotta px-3.5 py-1 rounded-full text-xs font-bold shadow-2xs">
          <Truck className="w-4 h-4 text-terracotta" />
          <span>Trụ Cột 03 Của HolaStay • Đã Xác Thực Nhu Cầu 92.2% Sinh Viên</span>
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-dark-espresso tracking-tight leading-tight">
          HolaMove™ — Chuyển Trọ Có Bê Vác <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-terracotta via-warm-orange to-terracotta">
            Lên Tận Phòng Cho Sinh Viên Hòa Lạc
          </span>
        </h1>
        <p className="text-sm sm:text-base text-[#5A4535] leading-relaxed max-w-2xl mx-auto">
          Khảo sát 141 sinh viên khẳng định khâu cực nhất khi chuyển trọ là <strong>đóng gói và bê vác đồ nặng (tủ lạnh, bàn học, đệm)</strong> lên tầng cao không thang máy. HolaMove kết nối mạng lưới xe tải nhỏ và CTV sinh viên uy tín, giá sinh viên nhất.
        </p>
      </div>

      {/* 2. Research Stats Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#FFF8EC] p-6 rounded-3xl border border-[#ECCB9D] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-terracotta/10 text-terracotta flex items-center justify-center shrink-0">
            <Boxes className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-dark-espresso">92.2%</div>
            <p className="text-xs text-[#6A5A4D]">Sinh viên sẵn sàng trả tiền dịch vụ bê vác tận phòng</p>
          </div>
        </div>

        <div className="bg-[#FFF8EC] p-6 rounded-3xl border border-[#ECCB9D] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-olive/15 text-olive flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-dark-espresso">100% CTV</div>
            <p className="text-xs text-[#6A5A4D]">Đội ngũ sinh viên CLB các trường hỗ trợ nhiệt tình, cẩn thận</p>
          </div>
        </div>

        <div className="bg-[#FFF8EC] p-6 rounded-3xl border border-[#ECCB9D] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-warm-orange/15 text-warm-orange flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-dark-espresso">100% Cam Kết</div>
            <p className="text-xs text-[#6A5A4D]">Bảo hiểm đền bù nếu xảy ra hư hại đồ đạc trong chuyến đi</p>
          </div>
        </div>
      </div>

      {/* 3. Pricing Packages */}
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-extrabold text-dark-espresso">Bảng Giá Dịch Vụ Minh Bạch</h2>
          <p className="text-xs text-[#6A5A4D] mt-1">Đồng giá cho tất cả các xã quanh ĐH FPT & ĐHQG Hòa Lạc (Tân Xã, Thạch Hòa, Bình Yên, Hạ Bằng, Phú Cát)</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {packages.map(pkg => (
            <div
              key={pkg.id}
              className={`bg-[#FFF8EC] rounded-3xl p-7 border transition-all flex flex-col justify-between relative shadow-xs hover:shadow-lg ${
                selectedPackage === pkg.id
                  ? 'border-terracotta ring-2 ring-terracotta/20 shadow-terracotta/10'
                  : 'border-[#ECCB9D]'
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-terracotta text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-xs">
                  Khuyên Dùng Cho Sinh Viên
                </div>
              )}

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#826E5D]">{pkg.name}</span>
                <div className="mt-2 mb-3">
                  <span className="text-3xl font-black text-dark-espresso">{pkg.priceLabel}</span>
                  <span className="text-xs text-[#826E5D] font-medium"> / chuyến cơ bản</span>
                </div>
                <p className="text-xs text-[#6A5A4D] leading-relaxed mb-6">{pkg.desc}</p>

                <ul className="space-y-2.5 text-xs text-[#382619]">
                  {pkg.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-olive shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-4 border-t border-[#ECCB9D]/60">
                <button
                  onClick={() => setSelectedPackage(pkg.id as any)}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs transition-colors ${
                    selectedPackage === pkg.id
                      ? 'bg-terracotta hover:bg-[#7D3206] text-white shadow-sm'
                      : 'bg-[#F5E6D0] hover:bg-[#EBD6BC] text-dark-espresso border border-[#ECCB9D]'
                  }`}
                >
                  {selectedPackage === pkg.id ? '✓ Đang chọn gói này' : 'Chọn gói này'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Interactive Quotation & Booking Section */}
      <div className="bg-[#24150D] text-[#FFF8EC] rounded-3xl p-6 sm:p-10 border border-[#42291A] shadow-xl max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-warm-orange bg-warm-orange/15 px-3 py-1 rounded-full border border-warm-orange/30">
            Dự Toán Trực Quan • Xác Nhận Trong 15 Phút
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-[#FFF8EC]">
            Ước Tính Chi Phí & Đăng Ký Đặt Xe
          </h3>
          <p className="text-xs text-[#D4BBA5]">
            Áp dụng mã ưu đãi <strong className="text-warm-orange">HOLASTAY10</strong> giảm 10% cho sinh viên FPTU & VNU Hòa Lạc
          </p>
        </div>

        {booked ? (
          <div className="bg-[#2E1B11] border border-olive/60 rounded-2xl p-8 text-center space-y-4 animate-fade-in">
            <CheckCircle2 className="w-14 h-14 text-olive mx-auto" />
            <h4 className="text-xl font-bold text-white">Đã Tiếp Nhận Yêu Cầu Chuyển Trọ!</h4>
            <p className="text-xs text-[#D4BBA5] max-w-md mx-auto leading-relaxed">
              Điều phối viên HolaMove sẽ liên hệ số điện thoại <strong className="text-white">{phone}</strong> qua Zalo trong vòng <strong>15 phút</strong> (8h - 22h) để xác nhận giờ bốc đồ, gửi thùng carton và chốt báo giá cố định.
            </p>
            <div className="pt-2">
              <button
                onClick={() => setBooked(false)}
                className="px-5 py-2.5 bg-[#382013] hover:bg-[#4D2D1B] text-warm-orange border border-[#5C3721] rounded-xl text-xs font-bold transition-colors"
              >
                Đặt thêm chuyến khác
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleBookingSubmit} className="space-y-6 text-xs">
            {/* Step A: Bulky Items Checklist */}
            <div className="p-5 bg-[#2E1B11] rounded-2xl border border-[#4A2D1B] space-y-3">
              <div className="flex items-center justify-between">
                <strong className="text-white text-xs sm:text-sm font-bold flex items-center gap-1.5">
                  <Boxes className="w-4 h-4 text-warm-orange" />
                  <span>Đồ đạc nặng cần hỗ trợ khuân vác (Tích chọn để tính giá chuẩn):</span>
                </strong>
                <span className="text-[11px] text-warm-orange font-semibold">Đã chọn {selectedItems.length} món</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {BULKY_ITEMS.map(item => {
                  const isChecked = selectedItems.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-colors ${
                        isChecked
                          ? 'bg-[#3D2314] border-warm-orange text-white'
                          : 'bg-[#1E110A] border-[#4A2D1B] text-[#D4BBA5] hover:border-[#6A4026]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleItem(item.id)}
                          className="w-4 h-4 rounded accent-warm-orange"
                        />
                        <span className="font-medium">{item.name}</span>
                      </div>
                      <span className="text-[10px] text-warm-orange font-semibold">+{formatCurrency(item.extraCost)}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Step B: Floor & Stairs Situation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Pickup location floor */}
              <div className="p-4 bg-[#2E1B11] rounded-2xl border border-[#4A2D1B] space-y-2">
                <strong className="text-[#FFF8EC] block font-semibold flex items-center gap-1.5">
                  <Building className="w-4 h-4 text-warm-orange" />
                  <span>Nơi chuyển đi (Tầng lầu)</span>
                </strong>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-[#D4BBA5] block mb-1">Vị trí tầng:</label>
                    <select
                      value={pickupFloor}
                      onChange={e => setPickupFloor(Number(e.target.value))}
                      className="w-full p-2 bg-[#1E110A] border border-[#4A2D1B] rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-warm-orange"
                    >
                      <option value={1}>Tầng 1 (Mặt đất)</option>
                      <option value={2}>Tầng 2</option>
                      <option value={3}>Tầng 3</option>
                      <option value={4}>Tầng 4 trở lên</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-[#D4BBA5] block mb-1">Thang máy:</label>
                    <select
                      value={pickupHasElevator ? 'yes' : 'no'}
                      onChange={e => setPickupHasElevator(e.target.value === 'yes')}
                      className="w-full p-2 bg-[#1E110A] border border-[#4A2D1B] rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-warm-orange"
                    >
                      <option value="yes">Có thang máy</option>
                      <option value="no">Cầu thang bộ</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Destination location floor */}
              <div className="p-4 bg-[#2E1B11] rounded-2xl border border-[#4A2D1B] space-y-2">
                <strong className="text-[#FFF8EC] block font-semibold flex items-center gap-1.5">
                  <Building className="w-4 h-4 text-warm-orange" />
                  <span>Nơi chuyển đến (Tầng lầu)</span>
                </strong>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-[#D4BBA5] block mb-1">Vị trí tầng:</label>
                    <select
                      value={destFloor}
                      onChange={e => setDestFloor(Number(e.target.value))}
                      className="w-full p-2 bg-[#1E110A] border border-[#4A2D1B] rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-warm-orange"
                    >
                      <option value={1}>Tầng 1 (Mặt đất)</option>
                      <option value={2}>Tầng 2</option>
                      <option value={3}>Tầng 3</option>
                      <option value={4}>Tầng 4 trở lên</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-[#D4BBA5] block mb-1">Thang máy:</label>
                    <select
                      value={destHasElevator ? 'yes' : 'no'}
                      onChange={e => setDestHasElevator(e.target.value === 'yes')}
                      className="w-full p-2 bg-[#1E110A] border border-[#4A2D1B] rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-warm-orange"
                    >
                      <option value="yes">Có thang máy</option>
                      <option value="no">Cầu thang bộ</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Step C: Contact & Addresses */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-[#D4BBA5] font-semibold block mb-1">Họ và tên sinh viên *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Nguyễn Văn A"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="w-full p-2.5 bg-[#1E110A] border border-[#4A2D1B] rounded-xl text-white placeholder-[#826E5D] focus:outline-none focus:ring-2 focus:ring-warm-orange"
                />
              </div>

              <div>
                <label className="text-[#D4BBA5] font-semibold block mb-1">Số điện thoại / Zalo *</label>
                <input
                  type="tel"
                  required
                  placeholder="VD: 0912xxxxxx"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full p-2.5 bg-[#1E110A] border border-[#4A2D1B] rounded-xl text-white placeholder-[#826E5D] focus:outline-none focus:ring-2 focus:ring-warm-orange"
                />
              </div>

              <div>
                <label className="text-[#D4BBA5] font-semibold block mb-1">Trường đang học</label>
                <select
                  value={school}
                  onChange={e => setSchool(e.target.value)}
                  className="w-full p-2.5 bg-[#1E110A] border border-[#4A2D1B] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-warm-orange"
                >
                  <option value="ĐH FPT Hòa Lạc">ĐH FPT Hòa Lạc</option>
                  <option value="ĐHQG Hà Nội (VNU-Hola)">ĐHQG Hà Nội (VNU-Hola)</option>
                  <option value="ĐH Văn Hóa Hòa Lạc">ĐH Văn Hóa Hòa Lạc</option>
                  <option value="Khác">Trường khác / Cán bộ CNC</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[#D4BBA5] font-semibold block mb-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-warm-orange" />
                  <span>Địa chỉ phòng cũ (Nơi bốc đồ đi) *</span>
                </label>
                <input
                  type="text"
                  required
                  value={pickupAddr}
                  onChange={e => setPickupAddr(e.target.value)}
                  className="w-full p-2.5 bg-[#1E110A] border border-[#4A2D1B] rounded-xl text-white placeholder-[#826E5D] focus:outline-none focus:ring-2 focus:ring-warm-orange"
                />
              </div>

              <div>
                <label className="text-[#D4BBA5] font-semibold block mb-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-warm-orange" />
                  <span>Địa chỉ phòng mới (Nơi chuyển đến) *</span>
                </label>
                <input
                  type="text"
                  required
                  value={destAddr}
                  onChange={e => setDestAddr(e.target.value)}
                  className="w-full p-2.5 bg-[#1E110A] border border-[#4A2D1B] rounded-xl text-white placeholder-[#826E5D] focus:outline-none focus:ring-2 focus:ring-warm-orange"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[#D4BBA5] font-semibold block mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-warm-orange" />
                  <span>Ngày chuyển dự kiến *</span>
                </label>
                <input
                  type="date"
                  required
                  value={moveDate}
                  onChange={e => setMoveDate(e.target.value)}
                  className="w-full p-2.5 bg-[#1E110A] border border-[#4A2D1B] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-warm-orange"
                />
              </div>

              <div>
                <label className="text-[#D4BBA5] font-semibold block mb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-warm-orange" />
                  <span>Khung giờ mong muốn</span>
                </label>
                <select
                  value={moveTimeSlot}
                  onChange={e => setMoveTimeSlot(e.target.value)}
                  className="w-full p-2.5 bg-[#1E110A] border border-[#4A2D1B] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-warm-orange"
                >
                  <option value="07:30 - 09:30 (Sáng sớm)">07:30 - 09:30 (Sáng sớm mát mẻ)</option>
                  <option value="09:30 - 11:30 (Giữa trưa)">09:30 - 11:30 (Trưa)</option>
                  <option value="14:00 - 16:00 (Chiều)">14:00 - 16:00 (Chiều sau ca học)</option>
                  <option value="16:30 - 18:30 (Chiều mát)">16:30 - 18:30 (Sau giờ tan trường)</option>
                  <option value="Cuối tuần">Thứ 7 hoặc Chủ Nhật</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[#D4BBA5] font-semibold block mb-1 text-xs">
                Ghi chú thêm cho bác tài / CTV HolaMove (không bắt buộc)
              </label>
              <textarea
                rows={2}
                value={additionalNotes}
                onChange={e => setAdditionalNotes(e.target.value)}
                placeholder="Ví dụ: Đồ có màn hình máy tính cần cẩn thận; ngõ sâu xe cách 30m; cần thêm hộp xốp..."
                className="w-full p-2.5 bg-[#1E110A] border border-[#4A2D1B] rounded-xl text-white placeholder-[#826E5D] focus:outline-none focus:ring-2 focus:ring-warm-orange text-xs"
              />
            </div>

            {/* Step D: Live Price Estimation Card */}
            <div className="p-5 bg-gradient-to-r from-[#382013] to-[#24150D] rounded-2xl border border-[#5C3721] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-warm-orange block">
                  Dự toán chi phí sơ bộ ({currentPkg.name}):
                </span>
                <div className="text-2xl sm:text-3xl font-black text-warm-orange">
                  {formatCurrency(estimatedTotal)}
                </div>
                <p className="text-[11px] text-[#D4BBA5] mt-0.5">
                  Đã gồm xe tải + khuân vác + {selectedItems.length} món cồng kềnh. Không phát sinh phụ phí ẩn.
                </p>
              </div>

              <div className="sm:text-right text-xs text-[#D4BBA5] border-t sm:border-t-0 sm:border-l border-[#4A2D1B] pt-3 sm:pt-0 sm:pl-4">
                <span className="text-[#FFF8EC] font-semibold block">Cam kết chuẩn HolaStay:</span>
                <span>Điều phối viên Zalo OA gọi lại trong 15 phút để chốt lịch chính xác.</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-terracotta hover:bg-[#7D3206] text-white font-black rounded-xl transition-all shadow-lg hover:shadow-terracotta/20 text-sm"
            >
              Gửi Yêu Cầu Đặt Chuyến Chuyển Trọ Ngay
            </button>
          </form>
        )}
      </div>

      {/* 5. Key Partner & Student Union Commitment */}
      <div className="p-6 sm:p-8 bg-[#FFF8EC] rounded-3xl border border-[#ECCB9D] max-w-4xl mx-auto space-y-4 text-xs text-[#5A4535]">
        <h4 className="font-bold text-dark-espresso text-sm flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-olive" />
          <span>Mạng Lưới Đối Tác & Bảo Đảm Dịch Vụ (Meeting Minutes #05)</span>
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3 bg-[#FAF0E1] rounded-xl border border-[#ECCB9D]">
            <strong className="text-dark-espresso block mb-1">Xe tải chuyên Hòa Lạc</strong>
            <p>Hợp tác với các bác tài xế địa phương, xe 500kg thùng kín luồn lách được mọi ngõ sâu Thôn Kim Bông, Bắc Phú Cát.</p>
          </div>
          <div className="p-3 bg-[#FAF0E1] rounded-xl border border-[#ECCB9D]">
            <strong className="text-dark-espresso block mb-1">CTV sinh viên nhiệt huyết</strong>
            <p>Tuyển chọn từ CLB sinh viên FPT & VNU, hỗ trợ khuân vác đồ đạc nhẹ nhàng, trung thực, cùng tuổi dễ giao tiếp.</p>
          </div>
          <div className="p-3 bg-[#FAF0E1] rounded-xl border border-[#ECCB9D]">
            <strong className="text-dark-espresso block mb-1">Vật liệu đóng gói an toàn</strong>
            <p>Cung cấp thùng carton 5 lớp, băng dính dán kín, màng xốp nổ bọc màn hình máy tính và tủ lạnh.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovingServicePage;
