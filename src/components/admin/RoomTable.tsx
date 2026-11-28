import React, { useState } from 'react';
import { Room, RoomStatus } from '../../types/room';
import { roomRepository } from '../../services/roomRepository';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency, formatShortPrice, formatDate } from '../../utils/formatters';
import { HolaStatusBadge } from '../rooms/HolaStatusBadge';
import { SmartImage } from '../common/SmartImage';
import {
  Search,
  Plus,
  Eye,
  EyeOff,
  Edit,
  Trash2,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface RoomTableProps {
  onEditRoom: (room: Room) => void;
  onAddNew: () => void;
}

export const RoomTable: React.FC<RoomTableProps> = ({ onEditRoom, onAddNew }) => {
  const { rooms, showToast, refreshRooms } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [areaFilter, setAreaFilter] = useState('');

  const filteredRooms = rooms.filter(room => {
    const matchesSearch =
      room.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.landlord.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || room.status === statusFilter;
    const matchesArea = !areaFilter || room.area === areaFilter;
    return matchesSearch && matchesStatus && matchesArea;
  });

  const handleStatusChange = (roomId: string, newStatus: RoomStatus) => {
    roomRepository.updateStatus(roomId, newStatus);
    refreshRooms();
    showToast(`Đã cập nhật trạng thái phòng: ${newStatus}`, 'success');
  };

  const handleToggleVisibility = (roomId: string, currentVisible: boolean) => {
    roomRepository.toggleVisibility(roomId);
    refreshRooms();
    showToast(
      currentVisible ? 'Đã ẩn phòng khỏi danh sách công khai' : 'Đã hiển thị phòng trở lại công khai',
      'info'
    );
  };

  const handleVerifyToday = (roomId: string) => {
    roomRepository.verifyRoomNow(roomId, 'Đội khảo sát HolaStay (Mô phỏng tại chỗ)');
    refreshRooms();
    showToast('Đã xác thực & đóng dấu kiểm định HolaStay ngày hôm nay!', 'success');
  };

  const handleDelete = (roomId: string, title: string) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa phòng "${title}" khỏi hệ thống?`)) {
      roomRepository.deleteRoom(roomId);
      refreshRooms();
      showToast('Đã xóa phòng thành công!', 'info');
    }
  };

  return (
    <div className="bg-[#FFF8EC] rounded-3xl border border-[#ECCB9D] shadow-sm overflow-hidden space-y-4 p-5 sm:p-6">
      {/* Top Filter & Actions Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#7A604D] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo tên phòng, địa chỉ, chủ trọ..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#ECCB9D] rounded-xl focus:ring-2 focus:ring-terracotta font-medium text-[#382619]"
            />
          </div>

          {/* Area dropdown */}
          <select
            value={areaFilter}
            onChange={e => setAreaFilter(e.target.value)}
            className="text-xs py-2 px-3 bg-white border border-[#ECCB9D] rounded-xl font-medium text-[#382619]"
          >
            <option value="">Tất cả xã</option>
            <option value="Tân Xã">Tân Xã</option>
            <option value="Thạch Hòa">Thạch Hòa</option>
            <option value="Bình Yên">Bình Yên</option>
            <option value="Hạ Bằng">Hạ Bằng</option>
          </select>

          {/* Status dropdown */}
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="text-xs py-2 px-3 bg-white border border-[#ECCB9D] rounded-xl font-medium text-[#382619]"
          >
            <option value="">Mọi trạng thái</option>
            <option value="available">Còn phòng</option>
            <option value="occupied">Hết phòng</option>
            <option value="needs_verification">Cần xác minh</option>
          </select>
        </div>

        <button
          onClick={onAddNew}
          className="inline-flex items-center justify-center gap-1.5 bg-terracotta hover:bg-[#7D3206] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm phòng trọ mới</span>
        </button>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto rounded-2xl border border-[#ECCB9D]">
        <table className="w-full text-left text-xs text-[#382619]">
          <thead className="bg-[#F5DDB9]/40 border-b border-[#ECCB9D] text-[#7A604D] font-bold uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-3 px-4">Phòng & Khu Vực</th>
              <th className="py-3 px-3">Giá Thuê / Điện Nước</th>
              <th className="py-3 px-3">Trạng Thái</th>
              <th className="py-3 px-3">Xác Thực Gần Nhất</th>
              <th className="py-3 px-3">Chủ Trọ</th>
              <th className="py-3 px-4 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECCB9D]/60">
            {filteredRooms.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12 text-[#7A604D]">
                  Không tìm thấy phòng trọ nào khớp với bộ lọc hiện tại.
                </td>
              </tr>
            ) : (
              filteredRooms.map(room => (
                <tr
                  key={room.id}
                  className={`hover:bg-[#F5DDB9]/25 transition-colors ${
                    !room.isVisible ? 'opacity-60 bg-[#F5DDB9]/10' : ''
                  }`}
                >
                  {/* Title & Thumbnail */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-[#ECCB9D]">
                        <SmartImage
                          src={room.thumbnail}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="max-w-xs">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="font-bold text-[#382619] line-clamp-1 hover:text-terracotta">
                            {room.title}
                          </span>
                          {!room.isVisible && (
                            <span className="bg-rose-100 text-rose-700 text-[9px] px-1.5 py-0.2 rounded font-bold">
                              ĐÃ ẨN
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#7A604D] flex items-center gap-2">
                          <span className="font-semibold text-terracotta bg-[#F5DDB9]/60 px-1.5 py-0.2 rounded">
                            {room.area}
                          </span>
                          <span>• {room.distanceToFptKm} km FPT</span>
                          <span>• {room.sizeM2} m²</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Pricing */}
                  <td className="py-3 px-3">
                    <div className="font-bold text-[#382619] text-sm">
                      {formatCurrency(room.baseRent)}
                    </div>
                    <div className="text-[11px] text-[#7A604D]">
                      Điện: <strong className="text-warm-orange">{formatShortPrice(room.utilities.electricityPerKwh)}/kWh</strong>
                    </div>
                  </td>

                  {/* Status Dropdown */}
                  <td className="py-3 px-3">
                    <select
                      value={room.status}
                      onChange={e => handleStatusChange(room.id, e.target.value as RoomStatus)}
                      className={`text-xs font-semibold py-1 px-2 rounded-lg border focus:outline-none cursor-pointer ${
                        room.status === 'available'
                          ? 'bg-olive/15 text-olive border-olive/30'
                          : room.status === 'occupied'
                          ? 'bg-[#F5DDB9]/40 text-[#7A604D] border-[#ECCB9D]'
                          : 'bg-warm-orange/15 text-warm-orange border-warm-orange/30'
                      }`}
                    >
                      <option value="available">🟢 Còn phòng</option>
                      <option value="occupied">⚪ Hết phòng</option>
                      <option value="needs_verification">🟡 Cần xác minh</option>
                    </select>
                  </td>

                  {/* Verification Date & Quick Verify Button */}
                  <td className="py-3 px-3">
                    <div className="flex flex-col gap-1">
                      <span className="text-[11px] font-medium text-[#5C4533]">
                        {room.isVerified ? `Ngày: ${formatDate(room.verifiedAt)}` : 'Chưa xác thực'}
                      </span>
                      <button
                        onClick={() => handleVerifyToday(room.id)}
                        className="inline-flex items-center gap-1 text-[10px] text-olive bg-olive/10 hover:bg-olive/20 font-semibold px-2 py-0.5 rounded-md border border-olive/30 transition-colors w-fit"
                        title="Đánh dấu đã cử người đến đo laser & kiểm tra đồng hồ hôm nay"
                      >
                        <ShieldCheck className="w-3 h-3 text-olive" />
                        <span>Xác minh hôm nay</span>
                      </button>
                    </div>
                  </td>

                  {/* Landlord Contact */}
                  <td className="py-3 px-3">
                    <div className="font-semibold text-[#382619] text-[11px]">
                      {room.landlord.name}
                    </div>
                    <div className="text-[10px] text-[#7A604D] font-mono">
                      {room.landlord.phone}
                    </div>
                  </td>

                  {/* Action Buttons */}
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        to={`/rooms/${room.id}`}
                        target="_blank"
                        className="p-1.5 text-[#7A604D] hover:text-[#382619] hover:bg-[#F5DDB9]/40 rounded-lg transition-colors"
                        title="Xem trang công khai"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>

                      <button
                        onClick={() => handleToggleVisibility(room.id, room.isVisible)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          room.isVisible
                            ? 'text-[#7A604D] hover:text-[#382619] hover:bg-[#F5DDB9]/40'
                            : 'text-rose-600 bg-rose-50 hover:bg-rose-100'
                        }`}
                        title={room.isVisible ? 'Ẩn phòng' : 'Bật hiển thị phòng'}
                      >
                        {room.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={() => onEditRoom(room)}
                        className="p-1.5 text-[#7A604D] hover:text-terracotta hover:bg-[#F5DDB9]/40 rounded-lg transition-colors"
                        title="Chỉnh sửa thông tin"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDelete(room.id, room.title)}
                        className="p-1.5 text-[#7A604D] hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Xóa phòng"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="text-right text-[11px] text-[#7A604D]">
        Hiển thị {filteredRooms.length} / {rooms.length} phòng trọ • Mọi thay đổi lưu tức thì vào LocalStorage
      </div>
    </div>
  );
};
