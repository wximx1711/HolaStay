import React from 'react';
import { useApp } from '../../contexts/AppContext';
import { UserRole } from '../../types/room';
import { roomRepository } from '../../services/roomRepository';
import { ShieldAlert, RotateCcw, User, Building, ShieldCheck } from 'lucide-react';

export const DemoBanner: React.FC = () => {
  const { role, setRole, showToast, refreshRooms } = useApp();

  const handleResetData = () => {
    if (window.confirm('Khôi phục toàn bộ danh sách phòng về dữ liệu khảo sát gốc của HolaStay?')) {
      roomRepository.resetToDefault();
      refreshRooms();
      showToast('Đã khôi phục dữ liệu mẫu khảo sát ban đầu', 'success');
    }
  };

  const roles: { id: UserRole; label: string; icon: React.ReactNode; desc: string }[] = [
    {
      id: 'student',
      label: 'Sinh viên (Khách)',
      icon: <User className="w-3.5 h-3.5" />,
      desc: 'Tìm kiếm, xem tổng chi phí HolaCost & so sánh phòng',
    },
    {
      id: 'landlord',
      label: 'Chủ trọ',
      icon: <Building className="w-3.5 h-3.5" />,
      desc: 'Đăng tin phòng & cập nhật trạng thái còn/hết phòng',
    },
    {
      id: 'admin',
      label: 'Ban Quản Trị',
      icon: <ShieldCheck className="w-3.5 h-3.5" />,
      desc: 'Quản lý duyệt xác minh thực tế, cập nhật chỉ số',
    },
  ];

  return (
    <aside aria-label="Thông báo chế độ demo" className="bg-[#23160D] text-[#FFF8EC] border-b border-[#3E2718] text-xs py-1.5 px-4 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Left: Demo badge & notice */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 bg-[#E87916]/20 text-[#E87916] font-bold px-2 py-0.5 rounded-full text-[11px] border border-[#E87916]/30">
            <ShieldAlert className="w-3 h-3" />
            Bản Thuyết Trình Demo MVP • EXE101 FPTU
          </span>
          <span className="hidden md:inline text-[#D8A571]">
            Dữ liệu phòng giả lập dựa trên 141 khảo sát thực tế tại Hòa Lạc
          </span>
        </div>

        {/* Right: Role Switcher & Reset Button */}
        <div className="flex items-center gap-2">
          <span className="text-[#DACDBD] font-medium hidden sm:inline">Xem với vai trò:</span>
          <div className="flex bg-[#382619] p-0.5 rounded-lg border border-[#4D3828]">
            {roles.map(r => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => {
                    setRole(r.id);
                    showToast(`Đã chuyển sang vai trò: ${r.label}`, 'info');
                  }}
                  title={r.desc}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all font-semibold text-[11px] ${
                    active
                      ? 'bg-[#963C08] text-[#FFF8EC] shadow-sm'
                      : 'text-[#DACDBD] hover:text-[#FFF8EC] hover:bg-[#4D3828]/60'
                  }`}
                >
                  {r.icon}
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={handleResetData}
            title="Khôi phục dữ liệu ban đầu"
            className="flex items-center gap-1 px-2 py-1 text-[#DACDBD] hover:text-[#FFF8EC] hover:bg-[#382619] rounded-md transition-colors text-[11px]"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden lg:inline">Đặt lại dữ liệu</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
