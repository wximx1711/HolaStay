export const money = (value: number) =>
  new Intl.NumberFormat("vi-VN").format(value) + " ₫";
const statusLabel: Record<string, string> = {
  UNKNOWN: "Chưa rõ tình trạng",
  DATA_VERIFIED: "Đã xác minh thông tin",
  AVAILABLE: "Còn phòng",
  RESERVED: "Đã đặt chỗ",
  OCCUPIED: "Đã thuê",
  UNAVAILABLE: "Tạm ngưng",
  DRAFT: "Bản nháp",
  PENDING_REVIEW: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Bị từ chối",
  SUSPENDED: "Tạm ngưng",
  ARCHIVED: "Đã lưu trữ",
  UNVERIFIED: "Chưa xác minh",
  VERIFIED: "Đã xác minh",
  PENDING: "Đang chờ",
  CONFIRMED: "Đã xác nhận",
  VISITED: "Chủ trọ báo đã xem",
  DECLINED: "Đã từ chối",
};
export const label = (value: string) => statusLabel[value] || value;
export const message = (error: unknown) =>
  error instanceof Error ? error.message : "Đã xảy ra lỗi. Vui lòng thử lại.";
