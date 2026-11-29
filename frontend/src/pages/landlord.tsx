import { label, message, money } from "../utils/format";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  api,
  mediaUrl,
  type ManagedRoom,
  type OwnedViewing,
  type Property,
} from "../services/api";
import { Empty, ErrorBox, Field } from "../components/common";

export function LandlordDashboard() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [rooms, setRooms] = useState<ManagedRoom[]>([]);
  const [viewings, setViewings] = useState<OwnedViewing[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => {
    try {
      const [p, r, v] = await Promise.all([
        api.properties(),
        api.ownedRooms(),
        api.ownedViewings(),
      ]);
      setProperties(p);
      setRooms(r.content);
      setViewings(v);
      setError("");
    } catch (err) {
      setError(message(err));
    }
  }, []);
  useEffect(() => {
    let active = true;
    Promise.all([api.properties(), api.ownedRooms(), api.ownedViewings()])
      .then(([propertiesResult, roomsResult, viewingsResult]) => {
        if (active) {
          setProperties(propertiesResult);
          setRooms(roomsResult.content);
          setViewings(viewingsResult);
        }
      })
      .catch((err) => {
        if (active) setError(message(err));
      });
    return () => {
      active = false;
    };
  }, []);
  const run = async (
    action: () => Promise<unknown>,
    success: string,
  ): Promise<boolean> => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
      await refresh();
      setNotice(success);
      return true;
    } catch (err) {
      setError(message(err));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const createProperty = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    void run(
      () =>
        api.createProperty({
          name: String(data.get("name")),
          address: String(data.get("address")),
          area: String(data.get("area")),
        }),
      "Đã tạo khu trọ.",
    ).then((ok) => {
      if (ok) form.reset();
    });
  };
  const createRoom = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    void run(
      () =>
        api.createRoom({
          propertyId: String(data.get("propertyId")),
          title: String(data.get("title")),
          description: String(data.get("description")),
          roomType: String(data.get("roomType")),
          sizeM2: Number(data.get("sizeM2")),
          maxOccupancy: Number(data.get("maxOccupancy")),
          rentVnd: Number(data.get("rentVnd")),
          depositVnd: Number(data.get("depositVnd")),
          electricityVnd: Number(data.get("electricityVnd")),
          waterVnd: Number(data.get("waterVnd")),
          internetVnd: Number(data.get("internetVnd")),
          serviceVnd: Number(data.get("serviceVnd")),
          parkingVnd: Number(data.get("parkingVnd")),
        }),
      "Đã tạo bản nháp phòng.",
    ).then((ok) => {
      if (ok) form.reset();
    });
  };
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-black">Quản lý nhà trọ</h1>
      <p className="mt-2 text-espresso-muted">
        Tạo khu trọ, thêm phòng và gửi tin cho Admin duyệt.
      </p>
      {error && (
        <div className="mt-5">
          <ErrorBox text={error} />
        </div>
      )}
      {notice && (
        <p role="status" className="mt-5 rounded-lg bg-olive-bg p-3 text-olive">
          {notice}
        </p>
      )}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">Tạo khu trọ</h2>
          <form onSubmit={createProperty} className="mt-4 space-y-3">
            <Field name="name" label="Tên khu trọ" required />
            <Field name="address" label="Địa chỉ" required />
            <Field name="area" label="Khu vực" required />
            <button
              disabled={busy}
              className="rounded-lg bg-terracotta px-5 py-2.5 font-bold text-white disabled:opacity-50"
            >
              Lưu khu trọ
            </button>
          </form>
          <p className="mt-5 text-sm text-espresso-muted">
            Đã có {properties.length} khu trọ.
          </p>
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">Tạo phòng</h2>
          {properties.length === 0 ? (
            <p className="mt-4 text-sm text-espresso-muted">
              Tạo khu trọ trước khi thêm phòng.
            </p>
          ) : (
            <form
              onSubmit={createRoom}
              className="mt-4 grid gap-3 sm:grid-cols-2"
            >
              <label className="text-sm font-semibold sm:col-span-2">
                Khu trọ
                <select
                  name="propertyId"
                  required
                  className="mt-1 block w-full rounded-lg border border-orange-200 px-3 py-2"
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} · {p.area}
                    </option>
                  ))}
                </select>
              </label>
              <div className="sm:col-span-2">
                <Field name="title" label="Tên phòng" required />
              </div>
              <label className="text-sm font-semibold sm:col-span-2">
                Mô tả phòng
                <textarea
                  name="description"
                  required
                  minLength={20}
                  maxLength={2000}
                  className="mt-1 block min-h-24 w-full rounded-lg border border-orange-200 p-3"
                />
              </label>
              <Field name="roomType" label="Loại phòng" required />
              <Field
                name="sizeM2"
                label="Diện tích (m²)"
                type="number"
                required
              />
              <Field
                name="maxOccupancy"
                label="Số người tối đa"
                type="number"
                required
              />
              <Field
                name="rentVnd"
                label="Giá thuê/tháng (₫)"
                type="number"
                required
              />
              <Field
                name="depositVnd"
                label="Tiền cọc (₫)"
                type="number"
                required
              />
              <Field
                name="electricityVnd"
                label="Điện (₫/kWh)"
                type="number"
                required
              />
              <Field
                name="waterVnd"
                label="Nước (₫/m³)"
                type="number"
                required
              />
              <Field
                name="internetVnd"
                label="Internet (₫/tháng)"
                type="number"
                required
              />
              <Field
                name="serviceVnd"
                label="Dịch vụ (₫/tháng)"
                type="number"
                required
              />
              <Field
                name="parkingVnd"
                label="Gửi xe (₫/tháng)"
                type="number"
                required
              />
              <button
                disabled={busy}
                className="rounded-lg bg-terracotta px-5 py-2.5 font-bold text-white disabled:opacity-50 sm:col-span-2"
              >
                Lưu bản nháp
              </button>
            </form>
          )}
        </section>
      </div>
      <section className="mt-8">
        <h2 className="mb-4 text-xl font-bold">Phòng của tôi</h2>
        {rooms.length === 0 ? (
          <Empty text="Chưa có phòng nào." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {rooms.map((room) => (
              <div
                key={room.id}
                className="rounded-2xl border border-orange-100 bg-white p-5"
              >
                <h3 className="font-bold">{room.title}</h3>
                <p className="mt-1 text-sm text-espresso-muted">
                  {money(room.rentVnd)} / tháng · {room.sizeM2} m²
                </p>
                <p className="mt-2 text-sm">
                  Tin đăng: <strong>{label(room.listingStatus)}</strong> · Xác
                  minh: <strong>{label(room.verificationStatus)}</strong>
                </p>
                {room.moderationReason && (
                  <p className="mt-2 text-sm text-red-700">
                    Lý do: {room.moderationReason}
                  </p>
                )}
                {room.imageIds.length > 0 && (
                  <div className="mt-3 flex gap-2 overflow-x-auto">
                    {room.imageIds.map((imageId) => (
                      <div key={imageId} className="shrink-0">
                        <img
                          src={mediaUrl(imageId, "landlord")}
                          alt={`Ảnh ${room.title}`}
                          className="h-20 w-24 rounded-lg object-cover"
                        />
                        {(room.listingStatus === "DRAFT" ||
                          room.listingStatus === "REJECTED") && (
                          <button
                            disabled={busy}
                            onClick={() =>
                              void run(
                                () => api.deleteRoomImage(imageId),
                                "Đã xóa ảnh.",
                              )
                            }
                            className="mt-1 block text-xs font-semibold text-red-700 disabled:opacity-50"
                          >
                            Xóa ảnh
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {(room.listingStatus === "DRAFT" ||
                  room.listingStatus === "REJECTED") && (
                  <label className="mt-3 block text-sm font-semibold">
                    Thêm ảnh phòng (JPEG, PNG hoặc WebP, tối đa 5 MB)
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={busy}
                      className="mt-1 block w-full text-xs"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file)
                          void run(
                            () => api.uploadRoomImage(room.id, file),
                            "Đã tải ảnh lên.",
                          );
                        event.target.value = "";
                      }}
                    />
                  </label>
                )}
                {(room.listingStatus === "DRAFT" ||
                  room.listingStatus === "REJECTED") && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      void run(
                        () => api.submitRoom(room.id),
                        "Đã gửi phòng để duyệt.",
                      )
                    }
                    className="mt-4 rounded-lg bg-olive px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                  >
                    Gửi duyệt
                  </button>
                )}
                {room.listingStatus === "APPROVED" &&
                  ["UNVERIFIED", "REJECTED", "EXPIRED"].includes(
                    room.verificationStatus,
                  ) && (
                    <button
                      disabled={busy}
                      onClick={() =>
                        void run(
                          () => api.requestVerification(room.id),
                          "Đã gửi yêu cầu xác minh phòng.",
                        )
                      }
                      className="mt-4 rounded-lg border border-olive px-4 py-2 text-sm font-bold text-olive disabled:opacity-50"
                    >
                      Yêu cầu xác minh
                    </button>
                  )}
              </div>
            ))}
          </div>
        )}
      </section>
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-bold">Yêu cầu xem phòng</h2>
        {viewings.length === 0 ? (
          <Empty text="Chưa có yêu cầu xem phòng." />
        ) : (
          <div className="space-y-3">
            {viewings.map((viewing) => (
              <div
                key={viewing.id}
                className="rounded-2xl border border-orange-100 bg-white p-5"
              >
                <h3 className="font-bold">{viewing.roomTitle}</h3>
                <p className="mt-1 text-sm">
                  {viewing.guestName} ·{" "}
                  <a
                    className="text-terracotta underline"
                    href={`mailto:${viewing.guestEmail}`}
                  >
                    {viewing.guestEmail}
                  </a>
                </p>
                <p className="mt-1 text-sm text-espresso-muted">
                  Mong muốn:{" "}
                  {new Date(viewing.desiredAt).toLocaleString("vi-VN")} ·{" "}
                  {label(viewing.status)}
                </p>
                {viewing.status === "PENDING" && (
                  <div className="mt-3 flex gap-2">
                    <button
                      disabled={busy}
                      onClick={() =>
                        void run(
                          () => api.decideViewing(viewing.id, true),
                          "Đã xác nhận lịch xem phòng.",
                        )
                      }
                      className="rounded-lg bg-olive px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                    >
                      Xác nhận
                    </button>
                    <button
                      disabled={busy}
                      onClick={() =>
                        void run(
                          () => api.decideViewing(viewing.id, false),
                          "Đã từ chối lịch xem phòng.",
                        )
                      }
                      className="rounded-lg border border-red-300 px-4 py-2 text-sm font-bold text-red-700 disabled:opacity-50"
                    >
                      Từ chối
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
