import React, { useState, useEffect } from 'react';
import { Room, LocationArea, RoomType, RoomStatus } from '../../types/room';
import { roomRepository } from '../../services/roomRepository';
import { useApp } from '../../contexts/AppContext';
import { X, Save, Home } from 'lucide-react';

interface RoomFormModalProps {
  roomToEdit?: Room | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}

const DEFAULT_AMENITIES_LIST = [
  'Điều hòa Inverter',
  'Bình nóng lạnh',
  'Tủ lạnh',
  'Máy giặt riêng',
  'Máy giặt chung',
  'Ban công thoáng gió',
  'Thang máy',
  'Khóa vân tay',
  'Camera an ninh',
  'Giờ giấc tự do',
  'Không chung chủ',
  'Bếp riêng',
  'Gác xép kiên cố',
];

export const RoomFormModal: React.FC<RoomFormModalProps> = ({
  roomToEdit,
  isOpen,
  onClose,
  onSaved,
}) => {
  const { showToast } = useApp();

  const [title, setTitle] = useState('');
  const [area, setArea] = useState<LocationArea>('Tân Xã');
  const [address, setAddress] = useState('');
  const [distanceToFptKm, setDistanceToFptKm] = useState(1.0);
  const [baseRent, setBaseRent] = useState(2500000);
  const [deposit, setDeposit] = useState(2500000);
  const [electricityPerKwh, setElectricityPerKwh] = useState(3500);
  const [waterPrice, setWaterPrice] = useState(80000);
  const [waterBillingType, setWaterBillingType] = useState<'per_person' | 'per_m3'>('per_person');
  const [internetPerRoom, setInternetPerRoom] = useState(100000);
  const [serviceFee, setServiceFee] = useState(50000);
  const [parkingFee, setParkingFee] = useState(0);

  const [sizeM2, setSizeM2] = useState(24);
  const [maxOccupancy, setMaxOccupancy] = useState(2);
  const [roomType, setRoomType] = useState<RoomType>('studio');
  const [status, setStatus] = useState<RoomStatus>('available');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [thumbnail, setThumbnail] = useState('');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [landlordName, setLandlordName] = useState('');
  const [landlordPhone, setLandlordPhone] = useState('');
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (roomToEdit) {
      setTitle(roomToEdit.title);
      setArea(roomToEdit.area);
      setAddress(roomToEdit.address);
      setDistanceToFptKm(roomToEdit.distanceToFptKm);
      setBaseRent(roomToEdit.baseRent);
      setDeposit(roomToEdit.deposit);
      setElectricityPerKwh(roomToEdit.utilities.electricityPerKwh);
      setWaterPrice(roomToEdit.utilities.waterPrice);
      setWaterBillingType(roomToEdit.utilities.waterBillingType);
      setInternetPerRoom(roomToEdit.utilities.internetPerRoom);
      setServiceFee(roomToEdit.utilities.serviceFee);
      setParkingFee(roomToEdit.utilities.parkingFee);
      setSizeM2(roomToEdit.sizeM2);
      setMaxOccupancy(roomToEdit.maxOccupancy);
      setRoomType(roomToEdit.roomType);
      setStatus(roomToEdit.status);
      setSelectedAmenities(roomToEdit.amenities);
      setThumbnail(roomToEdit.thumbnail);
      setVerificationNotes(roomToEdit.verificationNotes);
      setLandlordName(roomToEdit.landlord.name);
      setLandlordPhone(roomToEdit.landlord.phone);
      setIsVisible(roomToEdit.isVisible);
    } else {
      // Defaults for new room
      setTitle('');
      setArea('Tân Xã');
      setAddress('Xóm 2 Thôn Kim Bông, Tân Xã, Thạch Thất');
      setDistanceToFptKm(1.0);
      setBaseRent(2400000);
      setDeposit(2400000);
      setElectricityPerKwh(3500);
      setWaterPrice(80000);
      setWaterBillingType('per_person');
      setInternetPerRoom(90000);
      setServiceFee(50000);
      setParkingFee(0);
      setSizeM2(22);
      setMaxOccupancy(2);
      setRoomType('studio');
      setStatus('available');
      setSelectedAmenities(['Điều hòa Inverter', 'Bình nóng lạnh', 'Khóa vân tay', 'Giờ giấc tự do']);
      setThumbnail('https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80');
      setVerificationNotes('Đã tiếp nhận hồ sơ đăng ký từ chủ nhà. Sẽ kiểm tra công tơ điện và cấp tem HolaStay.');
      setLandlordName('Cô Hương (Chủ trọ)');
      setLandlordPhone('0912-xxx-789 (Demo)');
      setIsVisible(true);
    }
  }, [roomToEdit, isOpen]);

  if (!isOpen) return null;

  const handleAmenityToggle = (item: string) => {
    if (selectedAmenities.includes(item)) {
      setSelectedAmenities(selectedAmenities.filter(a => a !== item));
    } else {
      setSelectedAmenities([...selectedAmenities, item]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      showToast('Vui lòng nhập tên phòng', 'warning');
      return;
    }

    const payload = {
      title,
      area,
      address,
      distanceToFptKm: Number(distanceToFptKm),
      coordinates: [
        area === 'Tân Xã' ? 21.0180 : area === 'Thạch Hòa' ? 21.0110 : 21.0280,
        area === 'Tân Xã' ? 105.5320 : area === 'Thạch Hòa' ? 105.5210 : 105.5180,
      ] as [number, number],
      baseRent: Number(baseRent),
      deposit: Number(deposit),
      utilities: {
        electricityPerKwh: Number(electricityPerKwh),
        waterPrice: Number(waterPrice),
        waterBillingType,
        internetPerRoom: Number(internetPerRoom),
        serviceFee: Number(serviceFee),
        parkingFee: Number(parkingFee),
      },
      sizeM2: Number(sizeM2),
      maxOccupancy: Number(maxOccupancy),
      roomType,
      amenities: selectedAmenities,
      hasBalcony: selectedAmenities.some(a => a.toLowerCase().includes('ban công')),
      hasElevator: selectedAmenities.some(a => a.toLowerCase().includes('thang máy')),
      hasPrivateBathroom: true,
      hasAirConditioner: selectedAmenities.some(a => a.toLowerCase().includes('điều hòa')),
      hasWaterHeater: selectedAmenities.some(a => a.toLowerCase().includes('nóng lạnh')),
      hasKitchen: selectedAmenities.some(a => a.toLowerCase().includes('bếp')),
      hasFingerprintLock: selectedAmenities.some(a => a.toLowerCase().includes('vân tay')),
      thumbnail: thumbnail || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
      images: [
        thumbnail || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
      ],
      status,
      isVerified: true,
      verifiedAt: roomToEdit?.verifiedAt || new Date().toISOString().split('T')[0],
      verifiedBy: 'Ban quản trị HolaStay',
      verificationNotes,
      verificationCriteriaMet: [
        'Ảnh chụp phòng thực tế',
        'Đo đạc diện tích chuẩn',
        'Công tơ điện riêng độc lập',
      ],
      landlord: {
        name: landlordName || 'Chủ trọ liên kết',
        phone: landlordPhone || '0988-xxx-000 (Demo)',
        responseSpeed: 'Phản hồi trong 15 phút',
        isTrustedPartner: true,
      },
      description: `Phòng trọ tiện nghi tại ${area}, cách trường ĐH FPT ${distanceToFptKm}km. Đầy đủ tiện nghi cơ bản cho sinh viên.`,
      honestPros: ['Gần trường, thuận tiện đi lại', 'Giá cả điện nước minh bạch'],
      honestCons: ['Cần liên hệ đặt lịch xem phòng trước'],
      isVisible,
    };

    if (roomToEdit) {
      roomRepository.updateRoom(roomToEdit.id, payload);
      showToast('Đã cập nhật thông tin phòng thành công!', 'success');
    } else {
      roomRepository.createRoom(payload);
      showToast('Đã thêm phòng trọ mới vào hệ thống!', 'success');
    }

    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#FFF8EC] rounded-3xl shadow-2xl border border-[#ECCB9D] max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-[#24150D] to-[#1B0F09] text-[#FFF8EC] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-terracotta/25 text-warm-orange flex items-center justify-center border border-terracotta/40">
              <Home className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-[#FFF8EC]">
                {roomToEdit ? 'Chỉnh sửa phòng trọ' : 'Thêm phòng trọ mới vào HolaStay'}
              </h3>
              <p className="text-xs text-[#D9C1A5]">
                {roomToEdit ? `Mã phòng: ${roomToEdit.id}` : 'Dữ liệu sẽ lưu vào LocalStorage và hiển thị ngay'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#D9C1A5] hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Section 1: Basic Info */}
          <div>
            <h4 className="text-sm font-bold text-terracotta mb-3 pb-1 border-b border-[#ECCB9D] uppercase tracking-wider">
              1. Thông tin chung & Vị trí
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="font-semibold text-[#382619] block mb-1">Tên phòng / Tiêu đề niêm yết *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Studio Ban Công View Hồ Tân Xã..."
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl focus:ring-2 focus:ring-terracotta text-[#382619] font-medium"
                />
              </div>

              <div>
                <label className="font-semibold text-[#382619] block mb-1">Xã / Khu vực *</label>
                <select
                  value={area}
                  onChange={e => setArea(e.target.value as LocationArea)}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl focus:ring-2 focus:ring-terracotta font-medium text-[#382619]"
                >
                  <option value="Tân Xã">Tân Xã (Ven hồ, Xóm Chùa, Kim Bông)</option>
                  <option value="Thạch Hòa">Thạch Hòa (TĐC Bắc Phú Cát, Thôn 1)</option>
                  <option value="Bình Yên">Bình Yên (TĐC Bình Yên, Phúc Đức)</option>
                  <option value="Hạ Bằng">Hạ Bằng (Khu Công nghệ cao)</option>
                  <option value="Phú Cát">Phú Cát</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#382619] block mb-1">Khoảng cách tới ĐH FPT (km) *</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={distanceToFptKm}
                  onChange={e => setDistanceToFptKm(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl focus:ring-2 focus:ring-terracotta font-medium text-[#382619]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="font-semibold text-[#382619] block mb-1">Địa chỉ chi tiết</label>
                <input
                  type="text"
                  placeholder="Số nhà, ngõ, thôn..."
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl focus:ring-2 focus:ring-terracotta font-medium text-[#382619]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Pricing & Transparent Utilities */}
          <div>
            <h4 className="text-sm font-bold text-terracotta mb-3 pb-1 border-b border-[#ECCB9D] uppercase tracking-wider flex items-center gap-2">
              <span>2. Giá thuê & Biểu phí HolaCost™</span>
              <span className="text-[10px] bg-olive/15 text-olive font-semibold px-2 py-0.5 rounded-full border border-olive/30">
                Cam kết minh bạch
              </span>
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="font-semibold text-[#382619] block mb-1">Giá thuê phòng gốc (đ/tháng) *</label>
                <input
                  type="number"
                  step="50000"
                  required
                  value={baseRent}
                  onChange={e => setBaseRent(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl font-bold text-[#382619]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#382619] block mb-1">Tiền đặt cọc (đ)</label>
                <input
                  type="number"
                  step="50000"
                  value={deposit}
                  onChange={e => setDeposit(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl text-[#382619]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#382619] block mb-1">Đơn giá điện (đ/kWh) *</label>
                <input
                  type="number"
                  step="100"
                  required
                  value={electricityPerKwh}
                  onChange={e => setElectricityPerKwh(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl font-bold text-warm-orange"
                />
              </div>

              <div>
                <label className="font-semibold text-[#382619] block mb-1">Tiền nước sinh hoạt (đ)</label>
                <input
                  type="number"
                  step="5000"
                  value={waterPrice}
                  onChange={e => setWaterPrice(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl font-bold text-olive"
                />
              </div>

              <div>
                <label className="font-semibold text-[#382619] block mb-1">Hình thức tính nước</label>
                <select
                  value={waterBillingType}
                  onChange={e => setWaterBillingType(e.target.value as 'per_person' | 'per_m3')}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl text-[#382619]"
                >
                  <option value="per_person">Theo đầu người (/tháng)</option>
                  <option value="per_m3">Theo công tơ khối (/m³)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#382619] block mb-1">Wifi Internet (đ/phòng)</label>
                <input
                  type="number"
                  step="10000"
                  value={internetPerRoom}
                  onChange={e => setInternetPerRoom(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl text-[#382619]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#382619] block mb-1">Phí dịch vụ chung (đ)</label>
                <input
                  type="number"
                  step="10000"
                  value={serviceFee}
                  onChange={e => setServiceFee(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl text-[#382619]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#382619] block mb-1">Phí gửi xe (0 = Miễn phí)</label>
                <input
                  type="number"
                  step="10000"
                  value={parkingFee}
                  onChange={e => setParkingFee(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl text-[#382619]"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Specs & Status */}
          <div>
            <h4 className="text-sm font-bold text-terracotta mb-3 pb-1 border-b border-[#ECCB9D] uppercase tracking-wider">
              3. Thông số & Trạng thái phòng
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="font-semibold text-[#382619] block mb-1">Diện tích (m²)</label>
                <input
                  type="number"
                  value={sizeM2}
                  onChange={e => setSizeM2(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl text-[#382619]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#382619] block mb-1">Số người ở tối đa</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={maxOccupancy}
                  onChange={e => setMaxOccupancy(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl text-[#382619]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#382619] block mb-1">Loại phòng</label>
                <select
                  value={roomType}
                  onChange={e => setRoomType(e.target.value as RoomType)}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl text-[#382619]"
                >
                  <option value="studio">Studio</option>
                  <option value="khep_kin">Khép kín</option>
                  <option value="gac_xep">Gác xép</option>
                  <option value="can_ho_mini">Căn hộ mini</option>
                  <option value="chung_cu_mini">Chung cư mini</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#382619] block mb-1">Trạng thái hiện tại *</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as RoomStatus)}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl font-bold text-[#382619]"
                >
                  <option value="available">🟢 Còn phòng (Available)</option>
                  <option value="occupied">⚪ Hết phòng (Occupied)</option>
                  <option value="needs_verification">🟡 Cần xác minh lại</option>
                </select>
              </div>
            </div>

            {/* Visibility Toggle */}
            <div className="mt-3 flex items-center gap-3 p-3 bg-[#F5DDB9]/30 rounded-xl border border-[#ECCB9D]">
              <input
                type="checkbox"
                id="visCheck"
                checked={isVisible}
                onChange={e => setIsVisible(e.target.checked)}
                className="w-4 h-4 rounded accent-terracotta"
              />
              <label htmlFor="visCheck" className="text-xs font-semibold text-[#382619] cursor-pointer">
                Hiển thị công khai trên giao diện tìm kiếm của sinh viên
              </label>
            </div>
          </div>

          {/* Section 4: Amenities Checklist */}
          <div>
            <h4 className="text-sm font-bold text-terracotta mb-3 pb-1 border-b border-[#ECCB9D] uppercase tracking-wider">
              4. Danh mục tiện nghi
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {DEFAULT_AMENITIES_LIST.map(item => {
                const checked = selectedAmenities.includes(item);
                return (
                  <button
                    type="button"
                    key={item}
                    onClick={() => handleAmenityToggle(item)}
                    className={`p-2 rounded-xl border text-left font-medium transition-colors ${
                      checked
                        ? 'bg-olive/15 border-olive text-olive font-bold'
                        : 'bg-white hover:bg-[#F5DDB9]/30 border-[#ECCB9D] text-[#382619]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 5: Media & Verification Notes */}
          <div>
            <h4 className="text-sm font-bold text-terracotta mb-3 pb-1 border-b border-[#ECCB9D] uppercase tracking-wider">
              5. Hình ảnh & Biên bản kiểm định
            </h4>
            <div className="space-y-3">
              <div>
                <label className="font-semibold text-[#382619] block mb-1">URL Ảnh đại diện (Thumbnail)</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={thumbnail}
                  onChange={e => setThumbnail(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl text-[#382619]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#382619] block mb-1">
                  Ghi chú biên bản kiểm tra thực tế (HolaStay Verification Note)
                </label>
                <textarea
                  rows={2}
                  placeholder="Ghi nhận hiện trạng, chỉ số công tơ điện, áp lực nước, ban công..."
                  value={verificationNotes}
                  onChange={e => setVerificationNotes(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl text-[#382619]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#382619] block mb-1">Tên chủ trọ / Người quản lý</label>
                  <input
                    type="text"
                    value={landlordName}
                    onChange={e => setLandlordName(e.target.value)}
                    className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl text-[#382619]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#382619] block mb-1">Số điện thoại liên hệ (Demo)</label>
                  <input
                    type="text"
                    value={landlordPhone}
                    onChange={e => setLandlordPhone(e.target.value)}
                    className="w-full p-2.5 bg-white border border-[#ECCB9D] rounded-xl text-[#382619]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-[#ECCB9D] flex items-center justify-end gap-3 sticky bottom-0 bg-[#FFF8EC] py-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-[#ECCB9D] text-[#7A604D] font-semibold hover:bg-[#F5DDB9]/40"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-terracotta hover:bg-[#7D3206] text-white font-bold flex items-center gap-2 shadow-md"
            >
              <Save className="w-4 h-4" />
              <span>{roomToEdit ? 'Lưu cập nhật' : 'Thêm phòng mới'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
