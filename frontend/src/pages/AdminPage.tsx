import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { DashboardStats } from '../components/admin/DashboardStats';
import { RoomTable } from '../components/admin/RoomTable';
import { RoomFormModal } from '../components/admin/RoomFormModal';
import { Room } from '../types/room';
import {
  PlusCircle,
  RotateCcw,
  Info,
} from 'lucide-react';
import { roomRepository } from '../services/roomRepository';

export const AdminPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { role, setRole, showToast, refreshRooms } = useApp();

  const [formOpen, setFormOpen] = useState(() => searchParams.get('action') === 'new');
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);

  const handleOpenAdd = () => {
    setEditingRoom(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (room: Room) => {
    setEditingRoom(room);
    setFormOpen(true);
  };

  const handleResetData = () => {
    if (window.confirm('Khôi phục toàn bộ danh sách phòng về dữ liệu khảo sát gốc của HolaStay?')) {
      roomRepository.resetToDefault();
      refreshRooms();
      showToast('Đã khôi phục dữ liệu mẫu ban đầu', 'success');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-20">
      {/* Top Header & Role Indicator */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#ECCB9D]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-terracotta bg-[#FFF8EC] border border-[#ECCB9D] px-2.5 py-0.5 rounded-full shadow-2xs">
              Hệ Thống Quản Lý HolaManage™
            </span>
            <span className="text-xs text-[#6A5A4D]">
              Chế độ hiện tại: <strong className="text-dark-espresso uppercase">{role}</strong>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-dark-espresso mt-1">
            Bảng Quản Trị & Điều Hành Phòng Trọ
          </h1>
          <p className="text-xs sm:text-sm text-[#6A5A4D] mt-1">
            Mô phỏng quy trình tiếp nhận phòng trọ, cập nhật trạng thái còn/hết phòng và xác thực chỉ số laser tại Hòa Lạc.
          </p>
        </div>

        {/* Quick action controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleResetData}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#FFF8EC] hover:bg-[#F5E6D0] text-dark-espresso border border-[#ECCB9D] rounded-xl text-xs font-semibold transition-colors shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#6A5A4D]" />
            <span>Khôi phục dữ liệu mẫu</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 bg-terracotta hover:bg-[#7D3206] text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Thêm phòng mới</span>
          </button>
        </div>
      </div>

      {/* Role explanation banner */}
      <div className="p-4 bg-[#FFF8EC] rounded-2xl border border-[#ECCB9D] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-dark-espresso shadow-xs">
        <div className="flex items-center gap-2.5">
          <Info className="w-4 h-4 text-olive shrink-0" />
          <span>
            <strong className="text-terracotta">Phân quyền Demo:</strong> Bạn có thể chuyển đổi giữa 3 vai trò (Sinh viên, Chủ trọ, Admin) ở thanh điều khiển trên cùng. Toàn bộ thao tác CRUD và đổi trạng thái phòng sẽ lưu trực tiếp vào LocalStorage và phản ánh ngay tức thì ở phía người thuê.
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setRole('landlord')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              role === 'landlord' ? 'bg-terracotta text-white shadow-xs' : 'bg-[#FFF8EC] text-dark-espresso border border-[#ECCB9D] hover:bg-[#F5E6D0]'
            }`}
          >
            Chủ trọ
          </button>
          <button
            onClick={() => setRole('admin')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              role === 'admin' ? 'bg-terracotta text-white shadow-xs' : 'bg-[#FFF8EC] text-dark-espresso border border-[#ECCB9D] hover:bg-[#F5E6D0]'
            }`}
          >
            Admin
          </button>
        </div>
      </div>

      {/* Metrics & Statistics */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#826E5D]">
          Chỉ Số Vận Hành Trực Tuyến
        </h2>
        <DashboardStats />
      </section>

      {/* Main Room Management Table */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#826E5D]">
          Danh Sách Hồ Sơ Phòng Trọ (HolaManage CRUD)
        </h2>
        <RoomTable onEditRoom={handleOpenEdit} onAddNew={handleOpenAdd} />
      </section>

      {/* Add / Edit Room Modal */}
      <RoomFormModal
        isOpen={formOpen}
        roomToEdit={editingRoom}
        onClose={() => setFormOpen(false)}
        onSaved={refreshRooms}
      />
    </div>
  );
};
