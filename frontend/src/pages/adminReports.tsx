import { useCallback, useEffect, useState } from "react";
import { api, type RoomReport } from "../services/api";
import { message } from "../utils/format";
import { Empty } from "../components/common";
import { toast } from "../components/toast";
import { ConfirmDialog } from "../components/ConfirmDialog";

const reasons: Record<string, string> = {
  FALSE_INFORMATION: "Thông tin không đúng",
  UNAVAILABLE: "Phòng không còn cho thuê",
  FRAUD: "Nghi ngờ lừa đảo",
  OTHER: "Vấn đề khác",
};

export function AdminReports({ onChange }: { onChange: () => Promise<void> }) {
  const [items, setItems] = useState<RoomReport[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [target, setTarget] = useState<RoomReport | null>(null);
  const [notes, setNotes] = useState("");
  const load = useCallback(
    () =>
      api.pendingRoomReports(page).then((result) => {
        setItems(result.content);
        setTotalPages(result.page.totalPages);
        setTotalElements(result.page.totalElements);
        setError("");
      }),
    [page],
  );
  useEffect(() => {
    void load().catch((err) => setError(message(err)));
  }, [load]);
  const decide = async (action: "DISMISSED" | "HIDDEN") => {
    if (!target) return;
    setBusy(true);
    try {
      await api.decideRoomReport(target.id, action, notes.trim());
      void onChange();
      if (items.length === 1 && page > 0) setPage(page - 1);
      else await load();
      setTarget(null);
      setNotes("");
      toast.success(
        action === "HIDDEN"
          ? "Đã ẩn tin và gửi lý do cho chủ trọ."
          : "Đã đóng báo cáo.",
      );
    } catch (err) {
      toast.error(message(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section id="report-queue" className="mt-12 scroll-mt-24">
      <h2 className="text-2xl font-bold">
        Báo cáo tin vi phạm ({totalElements})
      </h2>
      <p className="mt-2 text-sm text-espresso-muted">
        Kiểm tra nội dung trước khi ẩn tin. Email người báo cáo chỉ dành cho
        quản trị viên.
      </p>
      {error && (
        <div role="alert" className="mt-4 text-sm text-red-700">
          {error}{" "}
          <button
            onClick={() => void load().catch((err) => setError(message(err)))}
            className="underline"
          >
            Thử lại
          </button>
        </div>
      )}
      {!error && items.length === 0 && (
        <div className="mt-4">
          <Empty text="Không có báo cáo đang chờ." />
        </div>
      )}
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl border border-orange-100 bg-white p-5"
          >
            <h3 className="font-bold">{item.roomTitle}</h3>
            <p className="mt-1 text-sm text-espresso-muted">
              {reasons[item.reason] ?? item.reason} ·{" "}
              {new Date(item.createdAt).toLocaleString("vi-VN")}
            </p>
            <p className="mt-2 whitespace-pre-line text-sm">{item.details}</p>
            <p className="mt-2 text-xs text-espresso-muted">
              Người báo cáo: {item.reporterEmail}
            </p>
            <button
              onClick={() => setTarget(item)}
              className="mt-3 rounded-lg bg-terracotta px-4 py-2 text-sm font-bold text-white"
            >
              Xử lý báo cáo
            </button>
          </article>
        ))}
      </div>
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
      {target && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void decide("DISMISSED");
          }}
          className="mt-5 rounded-2xl border border-orange-200 bg-white p-5"
        >
          <h3 className="font-bold">Xử lý: {target.roomTitle}</h3>
          <label className="mt-3 block text-sm font-semibold">
            Lý do quyết định
            <textarea
              required
              minLength={10}
              maxLength={1000}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="mt-1 block min-h-24 w-full rounded-lg border p-2"
            />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              disabled={busy || notes.trim().length < 10}
              className="rounded-lg border border-orange-200 px-4 py-2 font-bold text-terracotta disabled:opacity-50"
            >
              Không vi phạm
            </button>
            <button
              type="button"
              disabled={busy || notes.trim().length < 10}
              onClick={() => setTarget({ ...target, status: "CONFIRM_HIDE" })}
              className="rounded-lg bg-red-700 px-4 py-2 font-bold text-white disabled:opacity-50"
            >
              Ẩn tin
            </button>
            <button
              type="button"
              onClick={() => {
                setTarget(null);
                setNotes("");
              }}
              className="px-4 py-2"
            >
              Hủy
            </button>
          </div>
        </form>
      )}
      {target?.status === "CONFIRM_HIDE" && (
        <ConfirmDialog
          title="Ẩn tin đăng?"
          description={`Tin “${target.roomTitle}” sẽ ngừng hiển thị và chủ trọ phải chỉnh sửa, gửi duyệt lại. Lý do: ${notes}`}
          confirmLabel="Ẩn tin"
          busy={busy}
          onCancel={() => setTarget({ ...target, status: "PENDING" })}
          onConfirm={() => void decide("HIDDEN")}
        />
      )}
    </section>
  );
}
