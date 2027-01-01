import { useDashboardSync } from "../components/useDashboardSync";
import { label, message, money } from "../utils/format";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  api,
  mediaUrl,
  type ManagedRoom,
  type PendingVerification,
  type PendingReview,
  type AdminSummary,
} from "../services/api";
import { Empty, ErrorBox } from "../components/common";
import { AdminMoving } from "./adminMoving";
import { AdminAccounts } from "./adminAccounts";
import { AdminReports } from "./adminReports";
import { AdminReferences } from "./AdminReferences";
import { AdminAudit } from "./adminAudit";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { toast } from "../components/toast";

const declaredFee = (value: number | null) =>
  value === null ? "Chưa khai báo" : money(value);

const sections = new Set([
  "#pending-listings",
  "#verification-queue",
  "#review-queue",
  "#report-queue",
  "#moving-management",
  "#account-management",
  "#references",
  "#audit-log",
]);

export function AdminDashboard() {
  const [activeSection, setActiveSection] = useState(() =>
    sections.has(window.location.hash)
      ? window.location.hash
      : "#pending-listings",
  );
  const [rooms, setRooms] = useState<ManagedRoom[]>([]);
  const [verifications, setVerifications] = useState<PendingVerification[]>([]);
  const [reviews, setReviews] = useState<PendingReview[]>([]);
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [approvalTarget, setApprovalTarget] = useState<ManagedRoom | null>(
    null,
  );
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [verificationNotes, setVerificationNotes] = useState("");
  const [inspectionAt, setInspectionAt] = useState("");
  const [inspectionEnteredAt, setInspectionEnteredAt] = useState(0);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewRejectingId, setReviewRejectingId] = useState<string | null>(
    null,
  );
  const [reviewReason, setReviewReason] = useState("");
  const refresh = useCallback(async () => {
    try {
      const [result, pending, pendingReviews, stats] = await Promise.all([
        api.pendingRooms(),
        api.pendingVerifications(),
        api.pendingReviews(),
        api.adminSummary(),
      ]);
      setRooms(result.content);
      setVerifications(pending);
      setReviews(pendingReviews);
      setSummary(stats);
      setError("");
    } catch (err) {
      setError(message(err));
    }
  }, []);
  useDashboardSync(
    sections,
    "#pending-listings",
    setActiveSection,
    refresh,
    busy,
  );
  useEffect(() => {
    let active = true;
    Promise.all([
      api.pendingRooms(),
      api.pendingVerifications(),
      api.pendingReviews(),
      api.adminSummary(),
    ])
      .then(([result, pending, pendingReviews, stats]) => {
        if (active) {
          setRooms(result.content);
          setVerifications(pending);
          setReviews(pendingReviews);
          setSummary(stats);
        }
      })
      .catch((err) => {
        if (active) setError(message(err));
      });
    return () => {
      active = false;
    };
  }, []);
  const approve = async (room: ManagedRoom) => {
    setBusy(true);
    setError("");
    try {
      await api.approveRoom(room.id);
      await refresh();
      setApprovalTarget(null);
      toast.success("Đã duyệt tin đăng.");
    } catch (err) {
      toast.error(message(err));
    } finally {
      setBusy(false);
    }
  };
  const reject = async (
    event: FormEvent<HTMLFormElement>,
    room: ManagedRoom,
  ) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.rejectRoom(room.id, rejectionReason.trim());
      await refresh();
      setRejectingId(null);
      setRejectionReason("");
      toast.success("Đã từ chối tin đăng và gửi lý do cho chủ trọ.");
    } catch (err) {
      toast.error(message(err));
    } finally {
      setBusy(false);
    }
  };
  const decideVerification = async (
    verification: PendingVerification,
    approved: boolean,
  ) => {
    setBusy(true);
    setError("");
    try {
      await api.decideVerification(
        verification.id,
        approved,
        approved ? new Date(inspectionAt).toISOString() : null,
        verificationNotes.trim(),
      );
      await refresh();
      setReviewingId(null);
      setVerificationNotes("");
      setInspectionAt("");
      toast.success(approved ? "Đã xác minh phòng." : "Đã từ chối xác minh.");
    } catch (err) {
      toast.error(message(err));
    } finally {
      setBusy(false);
    }
  };
  const decideReview = async (item: PendingReview, approved: boolean) => {
    setBusy(true);
    setError("");
    try {
      await api.decideReview(
        item.id,
        approved,
        approved ? null : reviewReason.trim(),
      );
      await refresh();
      setReviewRejectingId(null);
      setReviewReason("");
      toast.success(approved ? "Đã duyệt đánh giá." : "Đã từ chối đánh giá.");
    } catch (err) {
      toast.error(message(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-black">Quản trị HolaStay</h1>
      <p className="mt-2 text-espresso-muted">
        Theo dõi dữ liệu thật và xử lý các yêu cầu đang chờ.
      </p>
      {summary && (
        <section
          aria-label="Tổng quan hệ thống"
          className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
        >
          {(
            [
              ["Phòng đang hiển thị", summary.publicRooms, "/rooms"],
              [
                "Chủ trọ hoạt động",
                summary.activeLandlords,
                "#account-management",
              ],
              ["Tin chờ duyệt", summary.pendingRooms, "#pending-listings"],
              [
                "Xác minh chờ xử lý",
                summary.pendingVerifications,
                "#verification-queue",
              ],
              ["Đánh giá chờ duyệt", summary.pendingReviews, "#review-queue"],
              ["Báo cáo chờ xử lý", summary.pendingReports, "#report-queue"],
              [
                "Đơn chuyển trọ mới",
                summary.requestedMovingOrders,
                "#moving-management",
              ],
            ] as const
          ).map(([title, count, href]) => (
            <a
              key={title}
              href={href}
              onClick={() => {
                if (href.startsWith("#")) setActiveSection(href);
              }}
              className="rounded-2xl border border-orange-100 bg-white p-4 shadow-sm hover:border-terracotta"
            >
              <span className="block text-xs font-semibold text-espresso-muted">
                {title}
              </span>
              <strong className="mt-2 block text-2xl text-terracotta">
                {count}
              </strong>
            </a>
          ))}
        </section>
      )}
      <nav
        aria-label="Mục quản trị"
        className="mt-6 flex flex-wrap gap-2 text-sm"
      >
        {[
          ["#pending-listings", `Tin chờ duyệt (${rooms.length})`],
          ["#verification-queue", `Xác minh (${verifications.length})`],
          ["#review-queue", `Đánh giá (${reviews.length})`],
          ["#report-queue", "Báo cáo tin"],
          ["#moving-management", "Chuyển trọ"],
          ["#account-management", "Tài khoản"],
          ["#references", "Trọ trên bản đồ"],
          ["#audit-log", "Nhật ký"],
        ].map(([href, text]) => (
          <a
            key={href}
            href={href}
            onClick={() => setActiveSection(href)}
            aria-current={activeSection === href ? "page" : undefined}
            className={`rounded-full border px-4 py-2 font-semibold hover:bg-orange-50 ${activeSection === href ? "border-terracotta bg-terracotta text-white hover:bg-terracotta" : "border-orange-200 bg-white text-terracotta"}`}
          >
            {text}
          </a>
        ))}
      </nav>
      {error && (
        <div className="mt-5">
          <ErrorBox text={error} />
        </div>
      )}
      <div
        id="pending-listings"
        hidden={activeSection !== "#pending-listings"}
        className="mt-8 scroll-mt-24 space-y-4"
      >
        {rooms.length === 0 ? (
          <Empty text="Không có tin chờ duyệt." />
        ) : (
          rooms.map((room) => (
            <div
              key={room.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-5 sm:flex-row sm:items-center"
            >
              <div>
                <h2 className="text-lg font-bold">{room.title}</h2>
                <p className="mt-1 text-sm text-espresso-muted">
                  {money(room.rentVnd)} / tháng · {room.sizeM2} m² ·{" "}
                  {room.roomType}
                </p>
                <p className="mt-1 text-xs text-espresso-muted">
                  Trạng thái xác minh: {label(room.verificationStatus)}
                </p>
                <details className="mt-3 max-w-xl rounded-lg border border-orange-100 bg-soft-ivory-light p-3 text-sm">
                  <summary className="cursor-pointer font-semibold text-terracotta">
                    Xem mô tả và chi phí trước khi duyệt
                  </summary>
                  <p className="mt-3 whitespace-pre-line leading-6">
                    {room.description}
                  </p>
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-orange-100 pt-3 text-xs sm:grid-cols-3">
                    <div>
                      <dt className="text-espresso-muted">Cọc</dt>
                      <dd className="font-semibold">
                        {money(room.depositVnd)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-espresso-muted">Điện / kWh</dt>
                      <dd className="font-semibold">
                        {declaredFee(room.electricityVnd)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-espresso-muted">Nước / m³</dt>
                      <dd className="font-semibold">
                        {declaredFee(room.waterVnd)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-espresso-muted">Internet / tháng</dt>
                      <dd className="font-semibold">
                        {declaredFee(room.internetVnd)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-espresso-muted">Dịch vụ / tháng</dt>
                      <dd className="font-semibold">
                        {declaredFee(room.serviceVnd)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-espresso-muted">Gửi xe / tháng</dt>
                      <dd className="font-semibold">
                        {declaredFee(room.parkingVnd)}
                      </dd>
                    </div>
                  </dl>
                </details>
                {room.imageIds.length > 0 && (
                  <div className="mt-3 flex gap-2 overflow-x-auto">
                    {room.imageIds.map((imageId) => (
                      <img
                        key={imageId}
                        src={mediaUrl(imageId, "admin")}
                        alt={`Ảnh ${room.title}`}
                        className="h-20 w-24 shrink-0 rounded-lg object-cover"
                      />
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2 sm:items-end">
                <div className="flex gap-2">
                  <button
                    disabled={busy}
                    onClick={() => setApprovalTarget(room)}
                    className="rounded-lg bg-terracotta px-5 py-2 font-bold text-white disabled:opacity-50"
                  >
                    Duyệt tin
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => setRejectingId(room.id)}
                    className="rounded-lg border border-orange-200 px-5 py-2 font-bold text-terracotta disabled:opacity-50"
                  >
                    Từ chối
                  </button>
                </div>
                {rejectingId === room.id && (
                  <form
                    onSubmit={(event) => void reject(event, room)}
                    className="w-full space-y-2 sm:w-72"
                  >
                    <label className="block text-sm font-semibold">
                      Lý do từ chối
                      <textarea
                        required
                        maxLength={500}
                        value={rejectionReason}
                        onChange={(event) =>
                          setRejectionReason(event.target.value)
                        }
                        className="mt-1 w-full rounded-lg border border-orange-200 p-2"
                      />
                    </label>
                    <button
                      disabled={busy || !rejectionReason.trim()}
                      className="rounded-lg bg-espresso-dark px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                    >
                      Xác nhận từ chối
                    </button>
                  </form>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      <section
        id="verification-queue"
        hidden={activeSection !== "#verification-queue"}
        className="mt-8 scroll-mt-24"
      >
        <h2 className="text-2xl font-bold">Yêu cầu xác minh thực địa</h2>
        <p className="mt-2 text-sm text-espresso-muted">
          Chỉ xác nhận sau khi đã kiểm tra phòng thực tế. Ghi chú kiểm tra chỉ
          lưu cho Admin, không hiển thị công khai.
        </p>
        {verifications.length === 0 ? (
          <div className="mt-4">
            <Empty text="Không có yêu cầu xác minh đang chờ." />
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {verifications.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-orange-100 bg-white p-5"
              >
                <h3 className="font-bold">{item.roomTitle}</h3>
                <p className="mt-1 text-sm text-espresso-muted">
                  Yêu cầu lúc{" "}
                  {new Date(item.requestedAt).toLocaleString("vi-VN")}
                </p>
                {reviewingId !== item.id ? (
                  <button
                    onClick={() => setReviewingId(item.id)}
                    className="mt-3 rounded-lg bg-olive px-4 py-2 text-sm font-bold text-white"
                  >
                    Xử lý yêu cầu
                  </button>
                ) : (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      void decideVerification(item, true);
                    }}
                    className="mt-4 space-y-3"
                  >
                    <label className="block text-sm font-semibold">
                      Thời điểm kiểm tra thực địa
                      <input
                        type="datetime-local"
                        step="1"
                        required
                        value={inspectionAt}
                        onChange={(event) => {
                          setInspectionEnteredAt(Date.now());
                          setInspectionAt(event.target.value);
                        }}
                        className="mt-1 block w-full rounded-lg border p-2"
                      />
                    </label>
                    {inspectionAt &&
                      (Date.parse(inspectionAt) <
                        Date.parse(item.requestedAt) ||
                        Date.parse(inspectionAt) > inspectionEnteredAt) && (
                        <p role="alert" className="text-sm text-red-700">
                          Thời điểm kiểm tra phải từ lúc chủ trọ gửi yêu cầu đến
                          hiện tại.
                        </p>
                      )}
                    <label className="block text-sm font-semibold">
                      Ghi chú nội bộ
                      <textarea
                        required
                        minLength={20}
                        maxLength={2000}
                        value={verificationNotes}
                        onChange={(event) =>
                          setVerificationNotes(event.target.value)
                        }
                        className="mt-1 block min-h-24 w-full rounded-lg border p-2"
                      />
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        disabled={
                          busy ||
                          !inspectionAt ||
                          Date.parse(inspectionAt) <
                            Date.parse(item.requestedAt) ||
                          Date.parse(inspectionAt) > inspectionEnteredAt ||
                          verificationNotes.trim().length < 20
                        }
                        className="rounded-lg bg-olive px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                      >
                        Xác nhận đã kiểm tra
                      </button>
                      <button
                        type="button"
                        disabled={busy || !verificationNotes.trim()}
                        onClick={() => void decideVerification(item, false)}
                        className="rounded-lg border border-red-300 px-4 py-2 text-sm font-bold text-red-700 disabled:opacity-50"
                      >
                        Từ chối
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewingId(null)}
                        className="rounded-lg px-4 py-2 text-sm"
                      >
                        Hủy
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
      <section
        id="review-queue"
        hidden={activeSection !== "#review-queue"}
        className="mt-8 scroll-mt-24"
      >
        <h2 className="text-2xl font-bold">Đánh giá chờ duyệt</h2>
        <p className="mt-2 text-sm text-espresso-muted">
          Kiểm tra nội dung trước khi hiển thị công khai. Email người gửi chỉ
          dành cho Admin.
        </p>
        {reviews.length === 0 ? (
          <div className="mt-4">
            <Empty text="Không có đánh giá chờ duyệt." />
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {reviews.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-orange-100 bg-white p-5"
              >
                <h3 className="font-bold">
                  {item.roomTitle} · {item.rating}/5
                </h3>
                <p className="mt-1 text-sm text-espresso-muted">
                  {item.authorName} · {item.authorEmail}
                </p>
                <p className="mt-3 whitespace-pre-line text-sm leading-6">
                  {item.body}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    disabled={busy}
                    onClick={() => void decideReview(item, true)}
                    className="rounded-lg bg-olive px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                  >
                    Duyệt đánh giá
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => setReviewRejectingId(item.id)}
                    className="rounded-lg border border-red-300 px-4 py-2 text-sm font-bold text-red-700 disabled:opacity-50"
                  >
                    Từ chối
                  </button>
                </div>
                {reviewRejectingId === item.id && (
                  <div className="mt-3">
                    <label className="block text-sm font-semibold">
                      Lý do từ chối
                      <textarea
                        required
                        maxLength={500}
                        value={reviewReason}
                        onChange={(event) =>
                          setReviewReason(event.target.value)
                        }
                        className="mt-1 block min-h-20 w-full rounded-lg border p-2"
                      />
                    </label>
                    <button
                      disabled={busy || !reviewReason.trim()}
                      onClick={() => void decideReview(item, false)}
                      className="mt-2 rounded-lg bg-espresso-dark px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                    >
                      Xác nhận từ chối
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
      {activeSection === "#moving-management" && (
        <AdminMoving onChange={refresh} />
      )}
      {activeSection === "#report-queue" && <AdminReports onChange={refresh} />}
      {activeSection === "#account-management" && (
        <AdminAccounts onChange={refresh} />
      )}
      {activeSection === "#references" && <AdminReferences />}
      {activeSection === "#audit-log" && <AdminAudit />}
      {approvalTarget && (
        <ConfirmDialog
          title="Duyệt tin đăng?"
          description={`Tin “${approvalTarget.title}” sẽ hiển thị công khai. Duyệt tin không đồng nghĩa với xác minh thực địa.`}
          confirmLabel="Duyệt và công khai"
          busy={busy}
          onCancel={() => setApprovalTarget(null)}
          onConfirm={() => void approve(approvalTarget)}
        />
      )}
    </div>
  );
}
