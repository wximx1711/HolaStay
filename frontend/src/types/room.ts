export type RoomStatus = 'available' | 'occupied' | 'needs_verification';

export type RoomType = 'studio' | 'khep_kin' | 'gac_xep' | 'can_ho_mini' | 'chung_cu_mini';

export type LocationArea = 'Tân Xã' | 'Thạch Hòa' | 'Bình Yên' | 'Hạ Bằng' | 'Phú Cát';

export interface UtilityFees {
  electricityPerKwh: number; // VND per kWh
  waterPrice: number;        // VND per person or m3
  waterBillingType: 'per_person' | 'per_m3';
  internetPerRoom: number;   // VND per room/month
  serviceFee: number;        // VND (cleaning, elevator, trash)
  parkingFee: number;        // VND per vehicle (0 if free)
}

export interface LandlordContact {
  name: string;
  phone: string; // Clearly labeled demo phone
  zaloPhone?: string;
  responseSpeed: string; // e.g., "Thường phản hồi trong 15 phút"
  isTrustedPartner: boolean;
}

export interface RoomReview {
  id: string;
  authorName: string;
  authorRole: string; // e.g. "Sinh viên K18 SE - ĐH FPT" | "Sinh viên ĐHQG Hà Nội (VNU-Hola)"
  stayDuration: string; // e.g. "Đã ở 6 tháng"
  rating: number; // 1 - 5
  createdAt: string; // YYYY-MM-DD
  content: string;
  isVerifiedTenant: boolean; // Chỉ bật khi có bằng chứng thuê thật ("Đã ở")
  verificationBadgeNote?: string; // e.g. "Xác thực qua hợp đồng thuê & đối soát Zalo"
  electricityAccuracyScore?: number; // Điểm trung thực tiền điện (1-5)
  soundproofingScore?: number; // Điểm cách âm (1-5)
  landlordReply?: {
    author: string;
    repliedAt: string;
    content: string;
  };
}

export interface Room {
  id: string;
  title: string;
  area: LocationArea;
  address: string;
  distanceToFptKm: number;
  distanceToVnuKm?: number; // Khoảng cách tới ĐH Quốc Gia Hà Nội cơ sở Hòa Lạc (km)
  coordinates: [number, number]; // [lat, lng]
  
  // Pricing
  baseRent: number;          // VND per month
  deposit: number;           // VND
  utilities: UtilityFees;
  
  // Dimensions & Capacity
  sizeM2: number;
  maxOccupancy: number;
  floor?: number;
  totalFloors?: number;
  roomType: RoomType;
  
  // Features & Amenities
  amenities: string[];
  hasBalcony: boolean;
  hasElevator: boolean;
  hasPrivateBathroom: boolean;
  hasAirConditioner: boolean;
  hasWaterHeater: boolean;
  hasKitchen: boolean;
  hasFingerprintLock: boolean;
  
  // Media
  images: string[];
  thumbnail: string;
  videoUrl?: string; // Video review thực tế (TikTok / YouTube Short)
  videoThumbnail?: string;
  
  // Status & Verification
  status: RoomStatus;
  isVerified: boolean;
  verifiedAt: string;        // YYYY-MM-DD
  verifiedBy: string;
  verificationNotes: string;
  verificationCriteriaMet: string[];
  
  // Contact & Meta
  landlord: LandlordContact;
  description: string;
  honestPros: string[];
  honestCons: string[];
  reviews?: RoomReview[]; // Đánh giá thực tế từ người đã ở
  isVisible: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CostCalculationInput {
  room: Room;
  occupantsCount: number;
  estimatedKwh: number;
  estimatedWaterUnits: number; // m3 or persons
  hasMotorbike: boolean;
}

export interface CostBreakdown {
  baseRent: number;
  electricityCost: number;
  waterCost: number;
  internetCost: number;
  serviceCost: number;
  parkingCost: number;
  totalEstimatedMonthly: number;
  costPerPerson: number;
}

export interface FilterState {
  keyword: string;
  area: string;
  roomType: string;
  status: string;
  maxPrice: number;
  minPrice: number;
  maxDistanceKm: number;
  campusTarget: 'all' | 'fpt' | 'vnu'; // Lọc theo trường FPTU hoặc VNU-Hola
  occupancy: number; // 0 for any
  selectedAmenities: string[];
  onlyVerified: boolean;
  sortBy: 'price_asc' | 'price_desc' | 'distance_asc' | 'distance_vnu_asc' | 'cost_asc' | 'date_desc';
}

export type UserRole = 'student' | 'landlord' | 'admin';

