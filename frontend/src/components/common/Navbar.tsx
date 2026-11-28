import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import { HolaStayLogo } from './HolaStayLogo';
import {
  Compass,
  MapPin,
  Scale,
  Truck,
  LayoutDashboard,
  Menu,
  X,
  PlusCircle,
  Sparkles,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { comparisonIds, role } = useApp();

  const navLinks = [
    {
      to: '/rooms',
      label: 'Khám phá phòng',
      icon: <Compass className="w-4 h-4" />,
    },
    {
      to: '/rooms?map=true',
      label: 'Bản đồ Hòa Lạc',
      icon: <MapPin className="w-4 h-4" />,
    },
    {
      to: '/compare',
      label: 'So sánh (HolaCompare)',
      icon: <Scale className="w-4 h-4" />,
      badge: comparisonIds.length > 0 ? comparisonIds.length : null,
    },
    {
      to: '/moving-service',
      label: 'Chuyển trọ HolaMove',
      icon: <Truck className="w-4 h-4" />,
      highlight: true,
    },
  ];

  const showAdminLink = role === 'admin' || role === 'landlord';

  return (
    <header className="bg-[#FFF8EC]/95 backdrop-blur-md border-b border-[#ECCB9D] sticky top-7 z-40 transition-all shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="focus:outline-none" onClick={() => setMobileMenuOpen(false)}>
          <HolaStayLogo size="md" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1.5">
          {navLinks.map(link => {
            const isActive = location.pathname === link.to.split('?')[0];
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all relative ${
                  isActive
                    ? 'text-[#963C08] bg-[#F5DDB9]/70 border border-[#ECCB9D] shadow-xs'
                    : 'text-[#382619] hover:text-[#963C08] hover:bg-[#F5DDB9]/40'
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
                {link.badge !== null && link.badge !== undefined && (
                  <span className="bg-[#E87916] text-[#FFF8EC] text-[11px] font-bold px-1.5 py-0.2 rounded-full leading-none">
                    {link.badge}
                  </span>
                )}
                {link.highlight && (
                  <span className="flex items-center gap-0.5 text-[10px] bg-[#606439]/15 text-[#606439] border border-[#606439]/30 px-1.5 py-0.5 rounded-full font-bold">
                    <Sparkles className="w-2.5 h-2.5" />
                    Trụ cột 3
                  </span>
                )}
              </Link>
            );
          })}

          {showAdminLink && (
            <Link
              to="/admin"
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                location.pathname === '/admin'
                  ? 'text-[#963C08] bg-[#F5DDB9]/70 border border-[#ECCB9D]'
                  : 'text-[#606439] hover:bg-[#606439]/10'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>{role === 'admin' ? 'Bảng Quản Trị' : 'Quản Lý Phòng'}</span>
            </Link>
          )}
        </nav>

        {/* Right CTA */}
        <div className="hidden sm:flex items-center gap-3">
          {showAdminLink ? (
            <Link
              to="/admin?action=new"
              className="inline-flex items-center gap-1.5 bg-[#606439] hover:bg-[#4F532E] text-[#FFF8EC] text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Thêm Phòng Mới</span>
            </Link>
          ) : (
            <Link
              to="/rooms"
              className="inline-flex items-center gap-1.5 bg-[#963C08] hover:bg-[#7E3105] text-[#FFF8EC] text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs hover:shadow transition-all"
            >
              <Compass className="w-4 h-4" />
              <span>Khám Phá Phòng Trọ</span>
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 lg:hidden">
          {comparisonIds.length > 0 && (
            <Link
              to="/compare"
              className="relative p-2 text-[#382619] bg-[#F5DDB9] rounded-xl border border-[#ECCB9D]"
              title="So sánh phòng"
            >
              <Scale className="w-5 h-5 text-[#963C08]" />
              <span className="absolute -top-1 -right-1 bg-[#E87916] text-[#FFF8EC] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {comparisonIds.length}
              </span>
            </Link>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#382619] hover:text-[#963C08] rounded-xl hover:bg-[#F5DDB9] focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#ECCB9D] bg-[#FFF8EC] px-4 pt-3 pb-6 space-y-2 shadow-xl animate-fade-in">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-[#382619] hover:bg-[#F5DDB9]/60"
            >
              <div className="flex items-center gap-3">
                {link.icon}
                <span>{link.label}</span>
              </div>
              {link.badge !== null && link.badge !== undefined && (
                <span className="bg-[#E87916] text-[#FFF8EC] text-xs font-bold px-2 py-0.5 rounded-full">
                  {link.badge}
                </span>
              )}
            </Link>
          ))}

          <Link
            to="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#606439] bg-[#606439]/10"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Khu Vực Quản Lý ({role === 'admin' ? 'Admin' : role === 'landlord' ? 'Chủ trọ' : 'Mô phỏng'})</span>
          </Link>

          <div className="pt-2">
            <Link
              to="/rooms"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center bg-[#963C08] hover:bg-[#7E3105] text-[#FFF8EC] font-bold py-2.5 rounded-xl text-xs shadow-xs"
            >
              Khám Phá Phòng Trọ Ngay
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
