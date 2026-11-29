import { useCallback, useEffect, useState } from "react";
import { api, type AuditEntry } from "../services/api";
import { message } from "../utils/format";
import { Empty } from "../components/common";

const actions: Record<string, string> = {
  ROOM_APPROVED: "Duyệt tin",
  ROOM_REJECTED: "Từ chối tin",
  ROOM_REPORT_HIDDEN: "Ẩn tin sau báo cáo",
  ROOM_REPORT_DISMISSED: "Đóng báo cáo",
  LANDLORD_SUSPENDED: "Khóa chủ trọ",
  LANDLORD_ACTIVATED: "Mở khóa chủ trọ",
  VERIFICATION_APPROVED: "Xác minh phòng",
  VERIFICATION_REJECTED: "Từ chối xác minh",
  REVIEW_APPROVED: "Duyệt đánh giá",
  REVIEW_REJECTED: "Từ chối đánh giá",
  MOVING_PACKAGE_CREATED: "Tạo gói chuyển trọ",
  MOVING_PACKAGE_UPDATED: "Cập nhật gói chuyển trọ",
  MOVING_ORDER_UPDATED: "Cập nhật đơn chuyển trọ",
};

export function AdminAudit() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState("");
  const load = useCallback(
    () =>
      api.adminAudit(page).then((result) => {
        setEntries(result.content);
        setTotalPages(result.page.totalPages);
        setError("");
      }),
    [page],
  );
  useEffect(() => {
    void load().catch((err) => setError(message(err)));
  }, [load]);
  return (
    <section id="audit-log" className="mt-8 scroll-mt-24">
      <h2 className="text-2xl font-bold">Nhật ký quản trị</h2>
      <p className="mt-2 text-sm text-espresso-muted">
        Các quyết định quản trị gần đây. Nhật ký không lưu mật khẩu, mã OTP hoặc
        ghi chú riêng tư.
      </p>
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}{" "}
          <button
            onClick={() => void load().catch((err) => setError(message(err)))}
            className="underline"
          >
            Thử lại
          </button>
        </p>
      )}
      {!error && entries.length === 0 && (
        <div className="mt-4">
          <Empty text="Chưa có hành động quản trị nào được ghi lại." />
        </div>
      )}
      <ol className="mt-4 space-y-3">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className="rounded-2xl border border-orange-100 bg-white p-4"
          >
            <strong className="block text-terracotta">
              {actions[entry.action] ?? entry.action}
            </strong>
            <p className="mt-1 break-all text-sm text-espresso-muted">
              {entry.actorEmail ?? "Hệ thống"} ·{" "}
              {new Date(entry.occurredAt).toLocaleString("vi-VN")}
            </p>
            <p className="mt-1 break-all text-xs text-espresso-muted">
              {entry.resourceType} · {entry.resourceId ?? "—"}
            </p>
          </li>
        ))}
      </ol>
      {totalPages > 1 && (
        <div className="mt-4 flex items-center gap-3 text-sm">
          <button
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
            className="rounded-lg border px-3 py-2 disabled:opacity-50"
          >
            Trang trước
          </button>
          <span>
            Trang {page + 1}/{totalPages}
          </span>
          <button
            disabled={page + 1 >= totalPages}
            onClick={() => setPage(page + 1)}
            className="rounded-lg border px-3 py-2 disabled:opacity-50"
          >
            Trang sau
          </button>
        </div>
      )}
    </section>
  );
}
