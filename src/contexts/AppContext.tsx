import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Room, UserRole, FilterState } from '../types/room';
import { roomRepository } from '../services/roomRepository';

interface ToastState {
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextType {
  rooms: Room[];
  role: UserRole;
  setRole: (role: UserRole) => void;
  comparisonIds: string[];
  addToComparison: (id: string) => boolean;
  removeFromComparison: (id: string) => void;
  clearComparison: () => void;
  isComparing: (id: string) => boolean;
  filter: FilterState;
  setFilter: React.Dispatch<React.SetStateAction<FilterState>>;
  updateFilter: (partial: Partial<FilterState>) => void;
  resetFilter: () => void;
  toast: ToastState | null;
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  refreshRooms: () => void;
}

const DEFAULT_FILTER: FilterState = {
  keyword: '',
  area: '',
  roomType: '',
  status: '',
  minPrice: 0,
  maxPrice: 5000000,
  maxDistanceKm: 5,
  campusTarget: 'all',
  occupancy: 0,
  selectedAmenities: [],
  onlyVerified: false,
  sortBy: 'distance_asc',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [rooms, setRooms] = useState<Room[]>(() => roomRepository.getAllRooms());
  const [role, setRole] = useState<UserRole>('student');
  const [comparisonIds, setComparisonIds] = useState<string[]>([]);
  const [filter, setFilter] = useState<FilterState>(DEFAULT_FILTER);
  const [toast, setToast] = useState<ToastState | null>(null);

  const refreshRooms = () => {
    setRooms(roomRepository.getAllRooms());
  };

  useEffect(() => {
    // Subscribe to repository updates
    const unsubscribe = roomRepository.subscribe(() => {
      setRooms(roomRepository.getAllRooms());
    });
    return unsubscribe;
  }, []);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const addToComparison = (id: string): boolean => {
    if (comparisonIds.includes(id)) {
      showToast('Phòng này đã có trong danh sách so sánh', 'info');
      return false;
    }
    if (comparisonIds.length >= 3) {
      showToast('Bạn chỉ có thể so sánh tối đa 3 phòng cùng lúc', 'warning');
      return false;
    }
    setComparisonIds([...comparisonIds, id]);
    showToast('Đã thêm phòng vào HolaCompare', 'success');
    return true;
  };

  const removeFromComparison = (id: string) => {
    setComparisonIds(comparisonIds.filter(itemId => itemId !== id));
    showToast('Đã xóa phòng khỏi danh sách so sánh', 'info');
  };

  const clearComparison = () => {
    setComparisonIds([]);
  };

  const isComparing = (id: string) => comparisonIds.includes(id);

  const updateFilter = (partial: Partial<FilterState>) => {
    setFilter(prev => ({ ...prev, ...partial }));
  };

  const resetFilter = () => {
    setFilter(DEFAULT_FILTER);
    showToast('Đã đặt lại toàn bộ bộ lọc', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        rooms,
        role,
        setRole,
        comparisonIds,
        addToComparison,
        removeFromComparison,
        clearComparison,
        isComparing,
        filter,
        setFilter,
        updateFilter,
        resetFilter,
        toast,
        showToast,
        refreshRooms,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
