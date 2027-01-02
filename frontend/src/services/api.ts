export type Role = "LANDLORD" | "ADMIN";
export type Account = { email: string; displayName: string; role: Role };
export type ManagedAccount = Account & {
  id: string;
  status: "ACTIVE" | "PENDING" | "SUSPENDED";
  createdAt: string;
};
export type Page<T> = {
  content: T[];
  page: {
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
  };
};
export type PublicRoom = {
  id: string;
  title: string;
  description: string;
  roomType: string;
  sizeM2: number;
  maxOccupancy: number;
  rentVnd: number;
  depositVnd: number;
  electricityVnd: number;
  waterVnd: number;
  internetVnd: number;
  serviceVnd: number;
  parkingVnd: number;
  area: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  occupancyStatus: string;
  verificationStatus: string;
  imageIds: string[];
};
export type CostQuote = {
  monthlyVnd: number;
  moveInVnd: number;
  electricityVnd: number;
  waterVnd: number;
  fixedFeesVnd: number;
};
export type ManagedRoom = {
  id: string;
  propertyId: string;
  title: string;
  description: string;
  roomType: string;
  sizeM2: number;
  maxOccupancy: number;
  rentVnd: number;
  depositVnd: number;
  electricityVnd: number | null;
  waterVnd: number | null;
  internetVnd: number | null;
  serviceVnd: number | null;
  parkingVnd: number | null;
  listingStatus: string;
  occupancyStatus: string;
  verificationStatus: string;
  visible: boolean;
  moderationReason: string | null;
  imageIds: string[];
};
export type RoomInput = {
  propertyId: string;
  title: string;
  description: string;
  roomType: string;
  sizeM2: number;
  maxOccupancy: number;
  rentVnd: number;
  depositVnd: number;
  electricityVnd: number;
  waterVnd: number;
  internetVnd: number;
  serviceVnd: number;
  parkingVnd: number;
};
export type AssistantReply = { answer: string; recommendations: PublicRoom[] };
export type Property = {
  id: string;
  name: string;
  address: string;
  area: string;
  latitude: number | null;
  longitude: number | null;
};
export type PendingVerification = {
  id: string;
  roomId: string;
  roomTitle: string;
  requestedAt: string;
};
export type OwnedViewing = {
  id: string;
  roomId: string;
  roomTitle: string;
  guestName: string;
  guestEmail: string;
  desiredAt: string;
  status: string;
};
export type PublicReview = {
  id: string;
  authorName: string;
  rating: number;
  body: string;
  createdAt: string;
  visitEvidence: "LANDLORD_REPORTED" | "UNCONFIRMED";
};
export type PublicReviews = {
  count: number;
  averageRating: number;
  reviews: PublicReview[];
};
export type PendingReview = PublicReview & {
  roomId: string;
  roomTitle: string;
  authorEmail: string;
};
export type RoomReport = {
  id: string;
  roomId: string;
  roomTitle: string;
  reporterEmail: string;
  reason: string;
  details: string;
  status: string;
  createdAt: string;
};
export type AdminSummary = {
  publicRooms: number;
  activeLandlords: number;
  pendingRooms: number;
  pendingVerifications: number;
  pendingReviews: number;
  pendingReports: number;
  requestedMovingOrders: number;
};
export type AuditEntry = {
  id: string;
  actorEmail: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  occurredAt: string;
};
export type MovingPackage = {
  id: string;
  name: string;
  description: string;
  basePriceVnd: number;
  active: boolean;
};
export type MovingOrderReceipt = {
  id: string;
  packageName: string;
  priceVnd: number;
  status: string;
};
export type AdminMovingOrder = MovingOrderReceipt & {
  guestName: string;
  guestEmail: string;
  pickupAddress: string;
  dropoffAddress: string;
  desiredAt: string;
  adminNotes: string | null;
};

const base = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
export const mediaUrl = (
  id: string,
  scope: "public" | "landlord" | "admin" = "public",
) =>
  `${base}/api/v1/${scope === "public" ? "media" : `${scope}/media`}/${encodeURIComponent(id)}`;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const method = init.method?.toUpperCase() || "GET";
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData))
    headers.set("Content-Type", "application/json");
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const csrf = await fetch(`${base}/api/v1/auth/csrf`, {
      credentials: "include",
    });
    if (!csrf.ok)
      throw new ApiError(csrf.status, "Không thể khởi tạo phiên bảo mật.");
    const token = (await csrf.json()) as { headerName: string; token: string };
    headers.set(token.headerName, token.token);
  }
  const response = await fetch(`${base}${path}`, {
    ...init,
    credentials: "include",
    headers,
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as {
      detail?: string;
      title?: string;
    };
    throw new ApiError(
      response.status,
      body.detail || body.title || `Yêu cầu thất bại (${response.status}).`,
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  adminSummary: () => request<AdminSummary>("/api/v1/admin/dashboard"),
  adminAudit: (page = 0) =>
    request<Page<AuditEntry>>(`/api/v1/admin/audit?page=${page}`),
  assistantStatus: () =>
    request<{ available: boolean }>("/api/v1/assistant/status"),
  assistantChat: (question: string) =>
    request<AssistantReply>("/api/v1/assistant/chat", {
      method: "POST",
      body: JSON.stringify({ question }),
    }),
  rooms: (params: URLSearchParams) =>
    request<Page<PublicRoom>>(`/api/v1/rooms?${params}`),
  room: (id: string) =>
    request<PublicRoom>(`/api/v1/rooms/${encodeURIComponent(id)}`),
  costQuote: (id: string, electricityKwh: number, waterM3: number) =>
    request<CostQuote>(
      `/api/v1/rooms/${encodeURIComponent(id)}/cost-quote?electricityKwh=${electricityKwh}&waterM3=${waterM3}`,
    ),
  createViewing: (
    id: string,
    guestName: string,
    guestEmail: string,
    desiredAt: string,
  ) =>
    request<{ id: string; status: string }>(
      `/api/v1/rooms/${encodeURIComponent(id)}/viewing-requests`,
      {
        method: "POST",
        body: JSON.stringify({ guestName, guestEmail, desiredAt }),
      },
    ),
  reviews: (id: string) =>
    request<PublicReviews>(`/api/v1/rooms/${encodeURIComponent(id)}/reviews`),
  createReview: (
    id: string,
    data: {
      viewingRequestId: string;
      email: string;
      authorName: string;
      rating: number;
      body: string;
    },
  ) =>
    request<{ id: string; status: string }>(
      `/api/v1/rooms/${encodeURIComponent(id)}/reviews`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    ),
  createRoomReport: (
    id: string,
    email: string,
    reason: string,
    details: string,
  ) =>
    request<{ id: string; status: string }>(
      `/api/v1/rooms/${encodeURIComponent(id)}/reports`,
      { method: "POST", body: JSON.stringify({ email, reason, details }) },
    ),
  pendingRoomReports: (page = 0) =>
    request<Page<RoomReport>>(`/api/v1/admin/reports?page=${page}`),
  decideRoomReport: (
    id: string,
    action: "DISMISSED" | "HIDDEN",
    notes: string,
  ) =>
    request<RoomReport>(
      `/api/v1/admin/reports/${encodeURIComponent(id)}/decision`,
      {
        method: "POST",
        body: JSON.stringify({ action, notes }),
      },
    ),
  pendingReviews: () => request<PendingReview[]>("/api/v1/admin/reviews"),
  decideReview: (id: string, approved: boolean, reason: string | null) =>
    request<void>(`/api/v1/admin/reviews/${encodeURIComponent(id)}/decision`, {
      method: "POST",
      body: JSON.stringify({ approved, reason }),
    }),
  movingPackages: () => request<MovingPackage[]>("/api/v1/moving/packages"),
  createMovingOrder: (data: {
    packageId: string;
    guestName: string;
    guestEmail: string;
    pickupAddress: string;
    dropoffAddress: string;
    desiredAt: string;
  }) =>
    request<MovingOrderReceipt>("/api/v1/moving/orders", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  movingOrderStatus: (id: string, email: string) =>
    request<MovingOrderReceipt>(
      `/api/v1/moving/orders/${encodeURIComponent(id)}/status`,
      {
        method: "POST",
        body: JSON.stringify({ email }),
      },
    ),
  adminMovingPackages: () =>
    request<MovingPackage[]>("/api/v1/admin/moving/packages"),
  saveMovingPackage: (
    id: string | null,
    data: {
      name: string;
      description: string;
      basePriceVnd: number;
      active: boolean;
    },
  ) =>
    request<MovingPackage>(
      id
        ? `/api/v1/admin/moving/packages/${encodeURIComponent(id)}`
        : "/api/v1/admin/moving/packages",
      {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(data),
      },
    ),
  adminMovingOrders: () =>
    request<AdminMovingOrder[]>("/api/v1/admin/moving/orders"),
  transitionMovingOrder: (id: string, status: string, notes: string) =>
    request<AdminMovingOrder>(
      `/api/v1/admin/moving/orders/${encodeURIComponent(id)}/status`,
      {
        method: "POST",
        body: JSON.stringify({ status, notes }),
      },
    ),
  ownedViewings: () =>
    request<OwnedViewing[]>("/api/v1/landlord/viewing-requests"),
  decideViewing: (id: string, confirm: boolean) =>
    request<OwnedViewing>(
      `/api/v1/landlord/viewing-requests/${encodeURIComponent(id)}/${confirm ? "confirm" : "decline"}`,
      { method: "POST" },
    ),
  reportVisit: (id: string) =>
    request<OwnedViewing>(
      `/api/v1/landlord/viewing-requests/${encodeURIComponent(id)}/report-visit`,
      { method: "POST" },
    ),
  me: () => request<Account>("/api/v1/auth/me"),
  updateProfile: (displayName: string) =>
    request<Account>("/api/v1/auth/profile", {
      method: "PUT",
      body: JSON.stringify({ displayName }),
    }),
  authFeatures: () =>
    request<{ emailAvailable: boolean }>("/api/v1/auth/features"),
  resendVerification: (email: string) =>
    request<{ message: string }>("/api/v1/auth/verify-email/resend", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  verifyEmail: (email: string, code: string) =>
    request<void>("/api/v1/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ email, code }),
    }),
  requestPasswordReset: (email: string) =>
    request<{ message: string }>("/api/v1/auth/password-reset/request", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  completePasswordReset: (email: string, code: string, newPassword: string) =>
    request<void>("/api/v1/auth/password-reset/complete", {
      method: "POST",
      body: JSON.stringify({ email, code, newPassword }),
    }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<void>("/api/v1/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  accounts: (page: number, search = "", status = "ALL") =>
    request<Page<ManagedAccount>>(
      `/api/v1/admin/accounts?page=${page}&search=${encodeURIComponent(search)}&status=${encodeURIComponent(status)}`,
    ),
  setAccountStatus: (id: string, action: "suspend" | "activate") =>
    request<ManagedAccount>(
      `/api/v1/admin/accounts/${encodeURIComponent(id)}/${action}`,
      { method: "POST" },
    ),
  login: (email: string, password: string) =>
    request<Account>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (email: string, password: string, displayName: string) =>
    request<{ message: string }>("/api/v1/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, displayName }),
    }),
  logout: () => request<void>("/api/v1/auth/logout", { method: "POST" }),
  properties: () => request<Property[]>("/api/v1/landlord/properties"),
  createProperty: (data: {
    name: string;
    address: string;
    area: string;
    latitude?: number | null;
    longitude?: number | null;
  }) =>
    request<Property>("/api/v1/landlord/properties", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateProperty: (
    id: string,
    data: {
      name: string;
      address: string;
      area: string;
      latitude?: number | null;
      longitude?: number | null;
    },
  ) =>
    request<Property>(`/api/v1/landlord/properties/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  ownedRooms: async () => {
    const rooms: ManagedRoom[] = [];
    for (let page = 0; ; page++) {
      const result = await request<Page<ManagedRoom>>(
        "/api/v1/landlord/rooms?size=30&page=" + page,
      );
      rooms.push(...result.content);
      if (page + 1 >= result.page.totalPages) return rooms;
    }
  },
  createRoom: (data: RoomInput) =>
    request<ManagedRoom>("/api/v1/landlord/rooms", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateRoom: (id: string, data: RoomInput) =>
    request<ManagedRoom>(`/api/v1/landlord/rooms/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  setRoomOccupancy: (id: string, status: string) =>
    request<ManagedRoom>(
      `/api/v1/landlord/rooms/${encodeURIComponent(id)}/occupancy`,
      {
        method: "PUT",
        body: JSON.stringify({ status }),
      },
    ),
  uploadRoomImage: (id: string, file: File) => {
    const form = new FormData();
    form.set("file", file);
    return request<{ id: string }>(
      `/api/v1/landlord/rooms/${encodeURIComponent(id)}/media`,
      {
        method: "POST",
        body: form,
      },
    );
  },
  deleteRoomImage: (id: string) =>
    request<void>(`/api/v1/landlord/media/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
  submitRoom: (id: string) =>
    request<ManagedRoom>(
      `/api/v1/landlord/rooms/${encodeURIComponent(id)}/submit`,
      { method: "POST" },
    ),
  requestVerification: (id: string) =>
    request<void>(
      `/api/v1/landlord/rooms/${encodeURIComponent(id)}/verification-requests`,
      { method: "POST" },
    ),
  pendingVerifications: () =>
    request<PendingVerification[]>("/api/v1/admin/verification-requests"),
  decideVerification: (
    id: string,
    approved: boolean,
    inspectionAt: string | null,
    notes: string,
  ) =>
    request<void>(
      `/api/v1/admin/verification-requests/${encodeURIComponent(id)}/decision`,
      {
        method: "POST",
        body: JSON.stringify({ approved, inspectionAt, notes }),
      },
    ),
  pendingRooms: () => request<Page<ManagedRoom>>("/api/v1/admin/rooms"),
  approveRoom: (id: string) =>
    request<ManagedRoom>(
      `/api/v1/admin/rooms/${encodeURIComponent(id)}/approve`,
      { method: "POST" },
    ),
  rejectRoom: (id: string, reason: string) =>
    request<ManagedRoom>(
      `/api/v1/admin/rooms/${encodeURIComponent(id)}/reject`,
      { method: "POST", body: JSON.stringify({ reason }) },
    ),
};
