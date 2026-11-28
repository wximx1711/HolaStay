import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { FilterDrawer } from '../components/search/FilterDrawer';
import { HolaCard } from '../components/rooms/HolaCard';
import { InteractiveMap } from '../components/map/InteractiveMap';
import { getDefaultEstimatedTotal } from '../utils/calculator';
import {
  LayoutGrid,
  List,
  Map as MapIcon,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  X,
  AlertCircle,
} from 'lucide-react';

export const DiscoveryPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { rooms, filter, updateFilter, resetFilter } = useApp();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showMap, setShowMap] = useState<boolean>(() => searchParams.get('map') === 'true');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [selectedMapRoomId, setSelectedMapRoomId] = useState<string | undefined>(undefined);
  const [displayCount, setDisplayCount] = useState<number>(9);

  // Read URL query params on mount if any (e.g. ?area=Tân Xã)
  useEffect(() => {
    const areaParam = searchParams.get('area');
    if (areaParam) {
      updateFilter({ area: areaParam });
    }
    if (searchParams.get('map') === 'true') {
      setShowMap(true);
    }
  }, [searchParams]);

  // Filtered dataset
  const filteredRooms = useMemo(() => {
    return rooms.filter(room => {
      // Must be visible
      if (!room.isVisible) return false;

      // Keyword
      if (filter.keyword) {
        const kw = filter.keyword.toLowerCase();
        const matchesTitle = room.title.toLowerCase().includes(kw);
        const matchesAddr = room.address.toLowerCase().includes(kw);
        const matchesLandlord = room.landlord.name.toLowerCase().includes(kw);
        if (!matchesTitle && !matchesAddr && !matchesLandlord) return false;
      }

      // Area
      if (filter.area && room.area !== filter.area) {
        return false;
      }

      // Campus Target & Max Distance
      if (filter.campusTarget === 'vnu') {
        const vnuDist = room.distanceToVnuKm ?? (room.distanceToFptKm + 1.2);
        if (vnuDist > filter.maxDistanceKm) return false;
      } else {
        if (room.distanceToFptKm > filter.maxDistanceKm) return false;
      }

      // Price range
      if (room.baseRent < filter.minPrice || room.baseRent > filter.maxPrice) {
        return false;
      }

      // Room type
      if (filter.roomType && room.roomType !== filter.roomType) {
        return false;
      }

      // Availability Status
      if (filter.status && room.status !== filter.status) {
        return false;
      }

      // Occupancy
      if (filter.occupancy > 0 && room.maxOccupancy < filter.occupancy) {
        return false;
      }

      // Only verified
      if (filter.onlyVerified && !room.isVerified) {
        return false;
      }

      // Amenities (all selected must be present)
      if (filter.selectedAmenities.length > 0) {
        const hasAllAmenities = filter.selectedAmenities.every(amenity =>
          room.amenities.some(a => a.toLowerCase().includes(amenity.toLowerCase()))
        );
        if (!hasAllAmenities) return false;
      }

      return true;
    }).sort((a, b) => {
      if (filter.sortBy === 'price_asc') return a.baseRent - b.baseRent;
      if (filter.sortBy === 'price_desc') return b.baseRent - a.baseRent;
      if (filter.sortBy === 'distance_asc') return a.distanceToFptKm - b.distanceToFptKm;
      if (filter.sortBy === 'distance_vnu_asc') {
        const aDist = a.distanceToVnuKm ?? (a.distanceToFptKm + 1.2);
        const bDist = b.distanceToVnuKm ?? (b.distanceToFptKm + 1.2);
        return aDist - bDist;
      }
      if (filter.sortBy === 'cost_asc') {
        return getDefaultEstimatedTotal(a) - getDefaultEstimatedTotal(b);
      }
      if (filter.sortBy === 'date_desc') return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      return 0;
    });
  }, [rooms, filter]);

  const displayedRooms = filteredRooms.slice(0, displayCount);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#ECCB9D]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-terracotta bg-[#F5DDB9]/50 border border-[#ECCB9D] px-2.5 py-0.5 rounded-full">
              Khám Phá Phòng Trọ
            </span>
            <span className="text-xs text-[#7A604D]">
              {filteredRooms.length} kết quả phù hợp
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-terracotta mt-1">
            Phòng Trọ Đã Xác Thực Quanh Hòa Lạc
          </h1>
        </div>

        {/* Search input in header */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#7A604D] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm tên trọ, ngõ, thôn..."
            value={filter.keyword}
            onChange={e => updateFilter({ keyword: e.target.value })}
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#FFF8EC] border border-[#ECCB9D] rounded-2xl focus:ring-2 focus:ring-terracotta font-medium shadow-xs text-[#382619]"
          />
          {filter.keyword && (
            <button
              onClick={() => updateFilter({ keyword: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A604D] hover:text-[#382619]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Control Bar: View toggles, Sort, Mobile filter trigger */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FFF8EC] p-3 rounded-2xl border border-[#ECCB9D] shadow-xs">
        {/* Mobile Filter Button */}
        <button
          onClick={() => setMobileFilterOpen(true)}
          className="lg:hidden flex items-center gap-1.5 bg-olive/15 text-olive font-bold px-3 py-2 rounded-xl text-xs border border-olive/30"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Bộ lọc ({filter.area || 'Tất cả'})</span>
        </button>

        {/* Map Toggle Button */}
        <button
          onClick={() => setShowMap(!showMap)}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
            showMap
              ? 'bg-terracotta text-white border-terracotta shadow-xs'
              : 'bg-[#F5DDB9]/30 hover:bg-[#F5DDB9]/50 text-[#382619] border-[#ECCB9D]'
          }`}
        >
          <MapIcon className="w-4 h-4" />
          <span>{showMap ? 'Ẩn bản đồ' : 'Xem bản đồ vị trí'}</span>
        </button>

        {/* Sort & View Mode Controls */}
        <div className="flex items-center gap-3 ml-auto">
          {/* Sort By Dropdown */}
          <div className="flex items-center gap-1.5 text-xs text-[#7A604D]">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#7A604D] hidden sm:inline" />
            <select
              value={filter.sortBy}
              onChange={e => updateFilter({ sortBy: e.target.value as any })}
              className="bg-white border border-[#ECCB9D] rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#382619] focus:outline-none"
            >
              <option value="distance_asc">Gần ĐH FPT nhất</option>
              <option value="distance_vnu_asc">Gần ĐHQG Hà Nội (VNU) nhất</option>
              <option value="cost_asc">Tổng chi phí HolaCost thấp nhất</option>
              <option value="price_asc">Giá phòng gốc: Thấp đến cao</option>
              <option value="price_desc">Giá phòng gốc: Cao đến thấp</option>
              <option value="date_desc">Mới cập nhật kiểm tra</option>
            </select>
          </div>

          {/* Grid / List view toggle */}
          <div className="hidden sm:flex items-center bg-[#F5DDB9]/40 p-0.5 rounded-xl border border-[#ECCB9D]">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-[#FFF8EC] text-terracotta shadow-xs font-bold' : 'text-[#7A604D] hover:text-[#382619]'
              }`}
              title="Xem dạng lưới"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list' ? 'bg-[#FFF8EC] text-terracotta shadow-xs font-bold' : 'text-[#7A604D] hover:text-[#382619]'
              }`}
              title="Xem dạng danh sách"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Optional Interactive Map Banner */}
      {showMap && (
        <div className="animate-fade-in space-y-2">
          <div className="flex items-center justify-between text-xs text-[#7A604D] px-1">
            <span className="font-semibold text-terracotta">Bản đồ vị trí phòng quanh ĐH FPT Hòa Lạc</span>
            <span>Bấm vào ghim để xem trước thông tin và tổng chi phí HolaCost</span>
          </div>
          <InteractiveMap
            rooms={filteredRooms}
            selectedRoomId={selectedMapRoomId}
            onSelectRoom={id => setSelectedMapRoomId(id)}
            height="380px"
          />
        </div>
      )}

      {/* Main Layout: Sidebar Filter + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Left Filter Sidebar (Desktop) */}
        <div className="hidden lg:block lg:col-span-1 sticky top-24">
          <FilterDrawer />
        </div>

        {/* Right Room Grid/List */}
        <div className="lg:col-span-3 space-y-6">
          {filteredRooms.length === 0 ? (
            /* Empty State */
            <div className="bg-[#FFF8EC] rounded-3xl border border-[#ECCB9D] p-12 text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 rounded-3xl bg-warm-orange/15 text-warm-orange flex items-center justify-center mx-auto border border-warm-orange/30">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[#382619]">
                Không tìm thấy phòng trọ phù hợp với tiêu chí lọc
              </h3>
              <p className="text-xs text-[#5C4533] max-w-md mx-auto leading-relaxed">
                Hãy thử mở rộng khoảng cách tìm kiếm, nới mức ngân sách hoặc bỏ chọn bớt một số tiện nghi cụ thể để xem thêm nhiều lựa chọn hơn.
              </p>
              <button
                onClick={resetFilter}
                className="inline-flex items-center gap-1.5 bg-terracotta text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs hover:bg-[#7D3206] transition-colors"
              >
                <span>Đặt lại tất cả bộ lọc</span>
              </button>
            </div>
          ) : (
            <>
              {/* Room Cards */}
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-5'
                    : 'flex flex-col gap-4'
                }
              >
                {displayedRooms.map(room => (
                  <HolaCard key={room.id} room={room} viewMode={viewMode} />
                ))}
              </div>

              {/* Load More Button if remaining */}
              {displayedRooms.length < filteredRooms.length && (
                <div className="text-center pt-6">
                  <button
                    onClick={() => setDisplayCount(prev => prev + 6)}
                    className="inline-flex items-center gap-2 bg-[#FFF8EC] hover:bg-[#F5DDB9]/40 border border-[#ECCB9D] text-[#382619] font-bold text-xs px-6 py-3 rounded-2xl shadow-xs transition-all hover:border-warm-orange"
                  >
                    <span>Xem thêm phòng trọ ({filteredRooms.length - displayedRooms.length} phòng còn lại)</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer Modal */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-sm lg:hidden animate-fade-in p-0 sm:p-4">
          <div className="bg-[#FFF8EC] rounded-t-3xl sm:rounded-3xl max-h-[85vh] w-full max-w-lg overflow-y-auto p-5 space-y-4 shadow-2xl border border-[#ECCB9D]">
            <div className="flex justify-between items-center pb-2 border-b border-[#ECCB9D]">
              <span className="font-bold text-base text-terracotta">Bộ Lọc Tìm Kiếm</span>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-1 text-[#7A604D] hover:text-[#382619]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterDrawer onCloseMobile={() => setMobileFilterOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
};
