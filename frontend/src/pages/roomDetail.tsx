import { label, message, money } from "../utils/format";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { Building2, MapPin } from "lucide-react";
import {
  api,
  mediaUrl,
  type CostQuote,
  type PublicRoom,
  type PublicReviews,
} from "../services/api";
import { ErrorBox } from "../components/common";
import { toast } from "../components/toast";

import { lazy, Suspense } from "react";
const ReferenceDetail = lazy(() =>
  import("./referenceDetail").then((m) => ({ default: m.ReferenceDetail })),
);
export function RoomDetail() {
  const { id } = useParams();
  return id?.startsWith("ref-") ? (
    <Suspense fallback={<p role="status">Đang tải…</p>}>
      <ReferenceDetail key={id} id={id.slice(4)} />
    </Suspense>
  ) : (
    <ManagedDetail key={id} />
  );
}
function ManagedDetail() {
  const { id } = useParams();
  const [room, setRoom] = useState<PublicRoom | null>(null);
  const [error, setError] = useState("");
  const [estimatedKwh, setEstimatedKwh] = useState(100);
  const [estimatedWaterM3, setEstimatedWaterM3] = useState(4);
  const [quote, setQuote] = useState<CostQuote | null>(null);
  const [quoteError, setQuoteError] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [bookingReference, setBookingReference] = useState("");
  const [bookingBusy, setBookingBusy] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [reviews, setReviews] = useState<PublicReviews | null>(null);
  const [reviewError, setReviewError] = useState("");
  const [reviewNotice, setReviewNotice] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState("");
  const [reportDone, setReportDone] = useState(false);
  useEffect(() => {
    if (id)
      api
        .room(id)
        .then(setRoom)
        .catch((err) => setError(message(err)));
  }, [id]);
  useEffect(() => {
    if (!id) return;
    let active = true;
    api
      .reviews(id)
      .then((result) => {
        if (active) setReviews(result);
      })
      .catch((err) => {
        if (active) setReviewError(message(err));
      });
    return () => {
      active = false;
    };
  }, [id]);
  useEffect(() => {
    if (!id) return;
    let active = true;
    api
      .costQuote(id, estimatedKwh, estimatedWaterM3)
      .then((result) => {
        if (active) {
          setQuote(result);
          setQuoteError("");
        }
      })
      .catch((err) => {
        if (active) {
          setQuote(null);
          setQuoteError(message(err));
        }
      });
    return () => {
      active = false;
    };
  }, [id, estimatedKwh, estimatedWaterM3]);
  const bookViewing = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setBookingBusy(true);
    setBookingError("");
    setBookingReference("");
    try {
      const result = await api.createViewing(
        id,
        String(data.get("guestName")),
        String(data.get("guestEmail")),
        new Date(String(data.get("desiredAt"))).toISOString(),
      );
      setBookingReference(result.id);
      toast.success("Đã gửi yêu cầu xem phòng. Chủ trọ sẽ xác nhận lịch.");
      form.reset();
    } catch (err) {
      setBookingError(message(err));
    } finally {
      setBookingBusy(false);
    }
  };
  const submitReview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setReviewBusy(true);
    setReviewError("");
    setReviewNotice("");
    try {
      await api.createReview(id, {
        viewingRequestId: String(data.get("viewingRequestId")),
        email: String(data.get("email")),
        authorName: String(data.get("authorName")),
        rating: Number(data.get("rating")),
        body: String(data.get("body")),
      });
      setReviewNotice(
        "Đã gửi đánh giá. Nội dung sẽ hiển thị sau khi Admin duyệt.",
      );
      toast.success("Đã gửi đánh giá để Admin kiểm duyệt.");
      form.reset();
    } catch (err) {
      setReviewError(message(err));
    } finally {
      setReviewBusy(false);
    }
  };
  const submitReport = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setReportBusy(true);
    setReportError("");
    try {
      await api.createRoomReport(
        id,
        String(data.get("email")),
        String(data.get("reason")),
        String(data.get("details")),
      );
      setReportDone(true);
      toast.success("Đã gửi báo cáo. Quản trị viên sẽ kiểm tra tin đăng.");
      form.reset();
    } catch (err) {
      setReportError(message(err));
      toast.error(message(err));
    } finally {
      setReportBusy(false);
    }
  };
  if (error)
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorBox text={error} />
        <Link to="/rooms" className="mt-4 inline-block text-terracotta">
          ← Quay lại tìm phòng
        </Link>
      </div>
    );
  if (!room)
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        Đang tải chi tiết phòng...
      </div>
    );
  return (
    <article className="mx-auto max-w-5xl px-4 py-10">
      <Link to="/rooms" className="text-sm font-semibold text-terracotta">
        ← Danh sách phòng
      </Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {room.imageIds.length ? (
            <>
              <img
                src={mediaUrl(room.imageIds[selectedImage] || room.imageIds[0])}
                alt={`Ảnh phòng ${room.title}`}
                className="h-72 w-full rounded-2xl object-cover sm:h-96"
              />
              {room.imageIds.length > 1 && (
                <div
                  className="mt-3 flex gap-2 overflow-x-auto"
                  aria-label="Ảnh phòng"
                >
                  {room.imageIds.map((imageId, index) => (
                    <button
                      key={imageId}
                      type="button"
                      onClick={() => setSelectedImage(index)}
                      className={`shrink-0 rounded-lg border-2 ${selectedImage === index ? "border-terracotta" : "border-transparent"}`}
                      aria-label={`Xem ảnh ${index + 1}`}
                    >
                      <img
                        src={mediaUrl(imageId)}
                        alt=""
                        className="h-16 w-20 rounded-md object-cover"
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="grid h-72 place-items-center rounded-2xl bg-gradient-to-br from-orange-100 to-amber-50 text-terracotta">
              <Building2 size={64} />
              <span className="sr-only">Chưa có ảnh phòng</span>
            </div>
          )}
          <h1 className="mt-6 text-3xl font-black">{room.title}</h1>
          <div className="mt-4 flex flex-wrap gap-3 text-sm font-bold">
            <a
              href="#cost"
              className="rounded-xl border border-orange-200 px-4 py-3 text-terracotta"
            >
              Tính chi phí
            </a>
            {room.occupancyStatus === "AVAILABLE" && (
              <a
                href="#visit"
                className="rounded-xl bg-terracotta px-4 py-3 text-white"
              >
                Đặt lịch xem phòng
              </a>
            )}
          </div>
          <p className="mt-4 whitespace-pre-line leading-7 text-espresso-muted">
            {room.description}
          </p>
          <p className="mt-3 flex items-center gap-2 text-espresso-muted">
            <MapPin size={18} />
            {room.address}, {room.area}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-white p-5 text-sm sm:grid-cols-4">
            <div>
              <span className="text-espresso-muted">Loại phòng</span>
              <strong className="mt-1 block">{room.roomType}</strong>
            </div>
            <div>
              <span className="text-espresso-muted">Diện tích</span>
              <strong className="mt-1 block">{room.sizeM2} m²</strong>
            </div>
            <div>
              <span className="text-espresso-muted">Tối đa</span>
              <strong className="mt-1 block">{room.maxOccupancy} người</strong>
            </div>
            <div>
              <span className="text-espresso-muted">Tình trạng</span>
              <strong className="mt-1 block">
                {label(room.occupancyStatus)}
              </strong>
            </div>
          </div>
        </div>
        <aside className="h-fit rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
          <p className="text-sm text-espresso-muted">Giá thuê mỗi tháng</p>
          <p className="mt-1 text-3xl font-black text-terracotta">
            {money(room.rentVnd)}
          </p>
          <div className="mt-5 space-y-3 border-t border-orange-100 pt-5 text-sm">
            <div className="flex justify-between">
              <span>Tiền cọc</span>
              <strong>{money(room.depositVnd)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Cần chuẩn bị ban đầu</span>
              <strong>{quote ? money(quote.moveInVnd) : "Đang tính..."}</strong>
            </div>
            <div className="flex justify-between">
              <span>Xác minh</span>
              <strong>{label(room.verificationStatus)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Điện / kWh</span>
              <strong>{money(room.electricityVnd)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Nước / m³</span>
              <strong>{money(room.waterVnd)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Internet / tháng</span>
              <strong>{money(room.internetVnd)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Dịch vụ / tháng</span>
              <strong>{money(room.serviceVnd)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Gửi xe / tháng</span>
              <strong>{money(room.parkingVnd)}</strong>
            </div>
          </div>
          <div className="mt-5 border-t border-orange-100 pt-5">
            <h2 id="cost" className="font-bold">
              Ước tính hàng tháng
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <label className="text-xs">
                Điện (kWh)
                <input
                  type="number"
                  min="0"
                  value={estimatedKwh}
                  onChange={(event) =>
                    setEstimatedKwh(
                      Math.max(0, Number(event.target.value) || 0),
                    )
                  }
                  className="mt-1 w-full rounded-lg border p-2"
                />
              </label>
              <label className="text-xs">
                Nước (m³)
                <input
                  type="number"
                  min="0"
                  value={estimatedWaterM3}
                  onChange={(event) =>
                    setEstimatedWaterM3(
                      Math.max(0, Number(event.target.value) || 0),
                    )
                  }
                  className="mt-1 w-full rounded-lg border p-2"
                />
              </label>
            </div>
            <p className="mt-3 text-xl font-black text-terracotta">
              {quote ? money(quote.monthlyVnd) : "Đang tính..."}
            </p>
            {quoteError && (
              <p role="alert" className="mt-2 text-sm text-red-700">
                {quoteError}
              </p>
            )}
          </div>
          <p className="mt-5 text-xs leading-5 text-espresso-muted">
            Ước tính dựa trên mức sử dụng bạn nhập; hóa đơn thực tế có thể khác.
          </p>
          {room.occupancyStatus === "AVAILABLE" && (
            <form
              onSubmit={(event) => void bookViewing(event)}
              className="mt-6 space-y-3 border-t border-orange-100 pt-5"
            >
              <h2 id="visit" className="font-bold">
                Đặt lịch xem phòng
              </h2>
              <p className="text-xs text-espresso-muted">
                Chủ trọ sẽ nhận yêu cầu và xác nhận lịch. Email chỉ hiển thị cho
                chủ trọ của phòng này.
              </p>
              <label className="block text-sm font-semibold">
                Tên của bạn
                <input
                  name="guestName"
                  required
                  maxLength={120}
                  className="mt-1 block w-full rounded-lg border p-2"
                />
              </label>
              <label className="block text-sm font-semibold">
                Email liên hệ
                <input
                  name="guestEmail"
                  type="email"
                  required
                  maxLength={320}
                  className="mt-1 block w-full rounded-lg border p-2"
                />
              </label>
              <label className="block text-sm font-semibold">
                Thời gian mong muốn
                <input
                  name="desiredAt"
                  type="datetime-local"
                  required
                  className="mt-1 block w-full rounded-lg border p-2"
                />
              </label>
              <button
                disabled={bookingBusy}
                className="w-full rounded-lg bg-olive px-4 py-2.5 font-bold text-white disabled:opacity-50"
              >
                Gửi yêu cầu xem phòng
              </button>
              {bookingError && (
                <p role="alert" className="text-sm text-red-700">
                  {bookingError}
                </p>
              )}
              {bookingReference && (
                <p role="status" className="break-all text-sm text-olive">
                  Đã gửi yêu cầu. Mã tham chiếu: {bookingReference}
                  <Link
                    className="block font-bold underline"
                    to="/viewing-status"
                    state={{ id: bookingReference }}
                  >
                    Tra cứu lịch xem phòng
                  </Link>
                </p>
              )}
            </form>
          )}
        </aside>
      </div>
      <section className="mt-10 rounded-2xl border border-orange-100 bg-white p-6">
        <h2 id="reviews" className="text-2xl font-bold">
          Đánh giá phòng
        </h2>
        <p className="mt-2 text-sm text-espresso-muted">
          {reviews?.count
            ? `${reviews.count} đánh giá · Trung bình ${reviews.averageRating.toFixed(1)}/5`
            : "Chưa có đánh giá đã duyệt."}
        </p>
        {reviews?.reviews.map((review) => (
          <div key={review.id} className="mt-5 border-t border-orange-100 pt-4">
            <p className="font-semibold">
              {review.authorName} · {review.rating}/5
            </p>
            <p className="mt-1 text-xs text-espresso-muted">
              {review.visitEvidence === "LANDLORD_REPORTED"
                ? "Buổi xem do chủ trọ báo đã diễn ra · Đánh giá đã kiểm duyệt · Chưa xác minh đã thuê"
                : "Đánh giá đã kiểm duyệt · Chưa xác minh buổi xem hoặc việc thuê"}
            </p>
            <p className="mt-1 whitespace-pre-line text-sm leading-6 text-espresso-muted">
              {review.body}
            </p>
          </div>
        ))}
        <form
          onSubmit={(event) => void submitReview(event)}
          className="mt-8 grid gap-3 border-t border-orange-100 pt-5 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <h3 className="font-bold">Gửi đánh giá sau buổi xem phòng</h3>
            <p className="mt-1 text-xs text-espresso-muted">
              Cần mã lịch xem mà Chủ trọ đã báo khách đến xem. Đánh giá được
              Admin kiểm duyệt trước khi công khai; không có nghĩa người viết đã
              thuê phòng.
            </p>
          </div>
          <label className="text-sm font-semibold">
            Mã yêu cầu xem phòng
            <input
              name="viewingRequestId"
              required
              defaultValue={bookingReference}
              className="mt-1 block w-full rounded-lg border p-2"
            />
          </label>
          <label className="text-sm font-semibold">
            Email đã đặt lịch
            <input
              name="email"
              type="email"
              required
              className="mt-1 block w-full rounded-lg border p-2"
            />
          </label>
          <label className="text-sm font-semibold">
            Tên hiển thị
            <input
              name="authorName"
              required
              maxLength={120}
              className="mt-1 block w-full rounded-lg border p-2"
            />
          </label>
          <label className="text-sm font-semibold">
            Điểm đánh giá
            <select
              name="rating"
              required
              className="mt-1 block w-full rounded-lg border p-2"
            >
              {[5, 4, 3, 2, 1].map((score) => (
                <option key={score} value={score}>
                  {score}/5
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold sm:col-span-2">
            Nội dung trải nghiệm
            <textarea
              name="body"
              required
              minLength={20}
              maxLength={2000}
              className="mt-1 block min-h-24 w-full rounded-lg border p-2"
            />
          </label>
          <button
            disabled={reviewBusy}
            className="rounded-lg bg-terracotta px-4 py-2.5 font-bold text-white disabled:opacity-50 sm:col-span-2"
          >
            Gửi đánh giá
          </button>
          {reviewError && (
            <p role="alert" className="text-sm text-red-700 sm:col-span-2">
              {reviewError}
            </p>
          )}
          {reviewNotice && (
            <p role="status" className="text-sm text-olive sm:col-span-2">
              {reviewNotice}
            </p>
          )}
        </form>
      </section>
      <section className="mt-10 border-t border-orange-100 pt-6">
        <details className="rounded-2xl border border-orange-100 bg-white p-5">
          <summary className="cursor-pointer font-semibold text-terracotta">
            Báo cáo tin đăng có vấn đề
          </summary>
          <p className="mt-3 text-sm text-espresso-muted">
            Báo cáo được gửi riêng cho quản trị viên. Email của bạn không hiển
            thị công khai.
          </p>
          {reportDone ? (
            <p role="status" className="mt-3 text-sm text-olive">
              Báo cáo đã được ghi nhận.
            </p>
          ) : (
            <form
              onSubmit={(event) => void submitReport(event)}
              className="mt-4 grid gap-3 sm:grid-cols-2"
            >
              <label className="text-sm font-semibold">
                Email liên hệ
                <input
                  name="email"
                  type="email"
                  required
                  maxLength={320}
                  className="mt-1 block w-full rounded-lg border p-2"
                />
              </label>
              <label className="text-sm font-semibold">
                Lý do
                <select
                  name="reason"
                  required
                  className="mt-1 block w-full rounded-lg border p-2"
                >
                  <option value="FALSE_INFORMATION">
                    Thông tin không đúng
                  </option>
                  <option value="UNAVAILABLE">Phòng không còn cho thuê</option>
                  <option value="FRAUD">Nghi ngờ lừa đảo</option>
                  <option value="OTHER">Vấn đề khác</option>
                </select>
              </label>
              <label className="text-sm font-semibold sm:col-span-2">
                Mô tả vấn đề
                <textarea
                  name="details"
                  required
                  minLength={20}
                  maxLength={1000}
                  className="mt-1 block min-h-24 w-full rounded-lg border p-2"
                />
              </label>
              <button
                disabled={reportBusy}
                className="rounded-lg bg-terracotta px-4 py-2 font-bold text-white disabled:opacity-50 sm:col-span-2"
              >
                Gửi báo cáo
              </button>
              {reportError && (
                <p role="alert" className="text-sm text-red-700 sm:col-span-2">
                  {reportError}
                </p>
              )}
            </form>
          )}
        </details>
      </section>
    </article>
  );
}
