import { Workspace } from "../components/Workspace";
import { useDashboardSync } from "../components/useDashboardSync";
import { label, message, money } from "../utils/format";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  api,
  mediaUrl,
  type ManagedRoom,
  type OwnedViewing,
  type Property,
  type RoomInput,
} from "../services/api";
import { Empty, ErrorBox, Field } from "../components/common";
import { toast } from "../components/toast";

function readRoomInput(form: HTMLFormElement): RoomInput {
  const data = new FormData(form);
  return {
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
  };
}

const sections = new Set([
  "#create-property",
  "#create-room",
  "#my-rooms",
  "#viewing-requests",
]);

export function LandlordDashboard() {
  const [activeSection, setActiveSection] = useState(() =>
    sections.has(window.location.hash) ? window.location.hash : "#my-rooms",
  );
  const [properties, setProperties] = useState<Property[]>([]);
  const [rooms, setRooms] = useState<ManagedRoom[]>([]);
  const [viewings, setViewings] = useState<OwnedViewing[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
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
  useDashboardSync(sections, "#my-rooms", setActiveSection, refresh, busy);
  useEffect(() => {
    let active = true;
    Promise.all([api.properties(), api.ownedRooms(), api.ownedViewings()])
      .then(([propertiesResult, roomsResult, viewingsResult]) => {
        if (active) {
          setProperties(propertiesResult);
          if (propertiesResult.length === 0 && !window.location.hash) {
            setActiveSection("#create-property");
          }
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
    try {
      await action();
      await refresh();
      toast.success(success);
      return true;
    } catch (err) {
      toast.error(message(err));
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
          latitude: data.get("latitude") ? Number(data.get("latitude")) : null,
          longitude: data.get("longitude")
            ? Number(data.get("longitude"))
            : null,
        }),
      "Đã tạo khu trọ.",
    ).then((ok) => {
      if (ok) {
        form.reset();
        setActiveSection("#create-room");
        window.location.hash = "create-room";
      }
    });
  };
  const createRoom = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    void run(
      () => api.createRoom(readRoomInput(form)),
      "Đã tạo bản nháp phòng.",
    ).then((ok) => {
      if (ok) {
        form.reset();
        setActiveSection("#my-rooms");
        window.location.hash = "my-rooms";
      }
    });
  };
  const updateRoom = (event: FormEvent<HTMLFormElement>, roomId: string) => {
    event.preventDefault();
    const values = readRoomInput(event.currentTarget);
    void run(
      () => api.updateRoom(roomId, values),
      "Đã lưu bản nháp. Gửi duyệt lại để công khai phòng.",
    );
  };
  const updateProperty = (event: FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void run(
      () =>
        api.updateProperty(id, {
          name: String(data.get("name")),
          address: String(data.get("address")),
          area: String(data.get("area")),
          latitude: data.get("latitude") ? Number(data.get("latitude")) : null,
          longitude: data.get("longitude")
            ? Number(data.get("longitude"))
            : null,
        }),
      "Đã cập nhật khu trọ. Các phòng liên quan cần được duyệt lại nếu thông tin thay đổi.",
    );
  };
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const filtered = rooms.filter(
    (r) =>
      (!filter || filter === r.listingStatus) &&
      r.title
        .toLocaleLowerCase("vi")
        .includes(query.trim().toLocaleLowerCase("vi")),
  );
  const waiting = viewings.filter((v) => v.status === "PENDING").length;
  return (
    <Workspace
      active={activeSection}
      select={setActiveSection}
      action={
        properties.length
          ? ["#create-room", "Thêm phòng"]
          : ["#create-property", "Tạo khu trọ"]
      }
      items={[
        ["#my-rooms", "Phòng của tôi", rooms.length],
        ["#viewing-requests", "Lịch xem", viewings.length],
        ["#create-property", "Khu trọ", properties.length],
        ["#create-room", "Tạo phòng"],
      ]}
      stats={[
        [
          "#my-rooms",
          "Tổng số phòng",
          rooms.length,
          () => {
            setQuery("");
            setFilter("");
          },
        ],
        ["#viewing-requests", "Lịch chờ xác nhận", waiting],
        ["#create-property", "Khu trọ", properties.length],
        [
          "#my-rooms",
          "Tin chờ duyệt",
          rooms.filter((r) => r.listingStatus === "PENDING_REVIEW").length,
          () => {
            setQuery("");
            setFilter("PENDING_REVIEW");
          },
        ],
      ]}
    >
      {error && (
        <div className="mt-5">
          <ErrorBox text={error} />
        </div>
      )}
      <div className="mt-8">
        <section
          id="create-property"
          hidden={activeSection !== "#create-property"}
          className="max-w-3xl scroll-mt-24 rounded-2xl bg-white p-6 shadow-sm"
        >
          <h2 className="text-xl font-bold">Tạo khu trọ</h2>
          <form onSubmit={createProperty} className="mt-4 space-y-3">
            <Field name="name" label="Tên khu trọ" required />
            <Field name="address" label="Địa chỉ" required />
            <Field name="area" label="Khu vực" required />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Vĩ độ (nếu biết)
                <input
                  name="latitude"
                  type="number"
                  min="-90"
                  max="90"
                  step="any"
                  className="mt-1 block w-full rounded-lg border p-2"
                />
              </label>
              <label className="text-sm font-semibold">
                Kinh độ (nếu biết)
                <input
                  name="longitude"
                  type="number"
                  min="-180"
                  max="180"
                  step="any"
                  className="mt-1 block w-full rounded-lg border p-2"
                />
              </label>
            </div>
            <p className="text-xs text-espresso-muted">
              Nhập cả hai tọa độ để hiển thị phòng trên bản đồ. Chỉ dùng vị trí
              đúng của khu trọ.
            </p>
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
          <div className="mt-3 space-y-2">
            {properties.map((property) => (
              <details
                key={property.id}
                className="rounded-lg border border-orange-100 p-3"
              >
                <summary className="cursor-pointer text-sm font-semibold">
                  {property.name} · Chỉnh sửa
                </summary>
                <form
                  onSubmit={(event) => updateProperty(event, property.id)}
                  className="mt-3 grid gap-3"
                >
                  <label className="text-sm font-semibold">
                    Tên khu trọ
                    <input
                      name="name"
                      required
                      maxLength={160}
                      defaultValue={property.name}
                      className="mt-1 block w-full rounded-lg border p-2"
                    />
                  </label>
                  <label className="text-sm font-semibold">
                    Địa chỉ
                    <input
                      name="address"
                      required
                      maxLength={300}
                      defaultValue={property.address}
                      className="mt-1 block w-full rounded-lg border p-2"
                    />
                  </label>
                  <label className="text-sm font-semibold">
                    Khu vực
                    <input
                      name="area"
                      required
                      maxLength={100}
                      defaultValue={property.area}
                      className="mt-1 block w-full rounded-lg border p-2"
                    />
                  </label>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <label className="text-sm font-semibold">
                      Vĩ độ
                      <input
                        name="latitude"
                        type="number"
                        step="any"
                        min="-90"
                        max="90"
                        defaultValue={property.latitude ?? ""}
                        className="mt-1 block w-full rounded-lg border p-2"
                      />
                    </label>
                    <label className="text-sm font-semibold">
                      Kinh độ
                      <input
                        name="longitude"
                        type="number"
                        step="any"
                        min="-180"
                        max="180"
                        defaultValue={property.longitude ?? ""}
                        className="mt-1 block w-full rounded-lg border p-2"
                      />
                    </label>
                  </div>
                  <label className="flex gap-2 text-xs">
                    <input type="checkbox" required />
                    Tôi hiểu thay đổi sẽ tạm ẩn các phòng liên quan để duyệt
                    lại.
                  </label>
                  <button
                    disabled={busy}
                    className="rounded-lg border border-terracotta px-4 py-2 text-sm font-bold text-terracotta disabled:opacity-50"
                  >
                    Lưu khu trọ
                  </button>
                </form>
              </details>
            ))}
          </div>
        </section>
        <section
          id="create-room"
          hidden={activeSection !== "#create-room"}
          className="max-w-3xl scroll-mt-24 rounded-2xl bg-white p-6 shadow-sm"
        >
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
      <section
        id="my-rooms"
        hidden={activeSection !== "#my-rooms"}
        className="mt-8 scroll-mt-24"
      >
        <div className="work-filter">
          <input
            type="search"
            aria-label="Tìm phòng của tôi"
            placeholder="Tìm theo tên phòng"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            aria-label="Trạng thái tin"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            {[
              ...new Set([
                "PENDING_REVIEW",
                ...rooms.map((r) => r.listingStatus),
              ]),
            ].map((status) => (
              <option key={status} value={status}>
                {label(status)}
              </option>
            ))}
          </select>
          <span role="status">{filtered.length} phòng</span>
        </div>
        {rooms.length === 0 ? (
          <Empty text="Chưa có phòng nào." />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {!filtered.length && (
              <button
                className="text-terracotta underline"
                onClick={() => {
                  setQuery("");
                  setFilter("");
                }}
              >
                Không có kết quả · Xóa bộ lọc
              </button>
            )}
            {filtered.map((room) => (
              <div
                key={room.id}
                className="rounded-2xl border border-orange-100 bg-white p-5"
              >
                <div className="room-line">
                  {room.imageIds.length > 0 && (
                    <img alt="" src={mediaUrl(room.imageIds[0], "landlord")} />
                  )}
                  <div>
                    <span data-status={room.listingStatus}>
                      {label(room.listingStatus)}
                    </span>
                    <h3 className="font-bold">{room.title}</h3>
                    <p className="mt-1 text-sm text-espresso-muted">
                      {money(room.rentVnd)} / tháng · {room.sizeM2} m²
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-sm">
                  Xác minh: <strong>{label(room.verificationStatus)}</strong>
                </p>
                {room.moderationReason && (
                  <p className="mt-2 text-sm text-red-700">
                    Lý do: {room.moderationReason}
                  </p>
                )}
                <label className="mt-3 block text-sm font-semibold">
                  Tình trạng phòng
                  <select
                    key={`${room.id}-${room.occupancyStatus}`}
                    defaultValue={room.occupancyStatus}
                    disabled={busy}
                    onChange={(event) =>
                      void run(
                        () => api.setRoomOccupancy(room.id, event.target.value),
                        "Đã cập nhật tình trạng phòng.",
                      )
                    }
                    className="mt-1 block w-full rounded-lg border border-orange-200 p-2"
                  >
                    <option value="AVAILABLE">Còn phòng</option>
                    <option value="RESERVED">Đã đặt chỗ</option>
                    <option value="OCCUPIED">Đã thuê</option>
                    <option value="UNAVAILABLE">Tạm ngưng</option>
                  </select>
                </label>
                {room.verificationStatus !== "PENDING" && (
                  <details className="mt-4 border-t border-orange-100 pt-3">
                    <summary className="cursor-pointer text-sm font-bold text-terracotta">
                      Chỉnh sửa thông tin và phí
                    </summary>
                    <form
                      onSubmit={(event) => updateRoom(event, room.id)}
                      className="mt-3 grid gap-3 sm:grid-cols-2"
                    >
                      <label className="text-sm font-semibold sm:col-span-2">
                        Khu trọ
                        <select
                          name="propertyId"
                          defaultValue={room.propertyId}
                          required
                          className="mt-1 block w-full rounded-lg border p-2"
                        >
                          {properties.map((property) => (
                            <option key={property.id} value={property.id}>
                              {property.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="text-sm font-semibold sm:col-span-2">
                        Tên phòng
                        <input
                          name="title"
                          required
                          maxLength={180}
                          defaultValue={room.title}
                          className="mt-1 block w-full rounded-lg border p-2"
                        />
                      </label>
                      <label className="text-sm font-semibold sm:col-span-2">
                        Mô tả
                        <textarea
                          name="description"
                          required
                          minLength={20}
                          maxLength={2000}
                          defaultValue={room.description}
                          className="mt-1 block min-h-24 w-full rounded-lg border p-2"
                        />
                      </label>
                      <label className="text-sm font-semibold">
                        Loại phòng
                        <input
                          name="roomType"
                          required
                          maxLength={40}
                          defaultValue={room.roomType}
                          className="mt-1 block w-full rounded-lg border p-2"
                        />
                      </label>
                      <label className="text-sm font-semibold">
                        Diện tích (m²)
                        <input
                          name="sizeM2"
                          type="number"
                          required
                          min="0.01"
                          step="0.01"
                          defaultValue={room.sizeM2}
                          className="mt-1 block w-full rounded-lg border p-2"
                        />
                      </label>
                      <label className="text-sm font-semibold">
                        Số người tối đa
                        <input
                          name="maxOccupancy"
                          type="number"
                          required
                          min="1"
                          max="20"
                          defaultValue={room.maxOccupancy}
                          className="mt-1 block w-full rounded-lg border p-2"
                        />
                      </label>
                      {(
                        [
                          "rentVnd",
                          "depositVnd",
                          "electricityVnd",
                          "waterVnd",
                          "internetVnd",
                          "serviceVnd",
                          "parkingVnd",
                        ] as const
                      ).map((key) => (
                        <label key={key} className="text-sm font-semibold">
                          {
                            {
                              rentVnd: "Giá thuê/tháng",
                              depositVnd: "Tiền cọc",
                              electricityVnd: "Điện/kWh",
                              waterVnd: "Nước/m³",
                              internetVnd: "Internet/tháng",
                              serviceVnd: "Dịch vụ/tháng",
                              parkingVnd: "Gửi xe/tháng",
                            }[key]
                          }{" "}
                          (₫)
                          <input
                            name={key}
                            type="number"
                            required
                            min="0"
                            defaultValue={room[key] ?? 0}
                            className="mt-1 block w-full rounded-lg border p-2"
                          />
                        </label>
                      ))}
                      {room.listingStatus === "APPROVED" && (
                        <label className="flex gap-2 text-xs sm:col-span-2">
                          <input type="checkbox" required />
                          Tôi hiểu tin sẽ tạm ẩn và cần Admin duyệt lại.
                        </label>
                      )}
                      <button
                        disabled={busy}
                        className="rounded-lg bg-terracotta px-4 py-2 text-sm font-bold text-white disabled:opacity-50 sm:col-span-2"
                      >
                        Lưu bản nháp
                      </button>
                    </form>
                  </details>
                )}
                {room.imageIds.length > 0 &&
                  (room.imageIds.length > 1 ||
                    room.listingStatus === "DRAFT" ||
                    room.listingStatus === "REJECTED") && (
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
      <section
        id="viewing-requests"
        hidden={activeSection !== "#viewing-requests"}
        className="mt-10 scroll-mt-24"
      >
        <h2 className="mb-4 text-xl font-bold">Yêu cầu xem phòng</h2>
        {viewings.length === 0 ? (
          <Empty text="Chưa có yêu cầu xem phòng." />
        ) : (
          <div className="space-y-3">
            {viewings.map((viewing) => (
              <div
                key={viewing.id}
                data-viewing-id={viewing.id}
                className="rounded-2xl border border-orange-100 bg-white p-5"
              >
                <h3 className="font-bold">{viewing.roomTitle}</h3>
                <p className="break-all text-xs text-espresso-muted">
                  Mã đặt lịch: {viewing.id}
                </p>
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
                {viewing.status === "CONFIRMED" &&
                  new Date(viewing.desiredAt).getTime() < now && (
                    <button
                      disabled={busy}
                      onClick={() =>
                        void run(
                          () => api.reportVisit(viewing.id),
                          "Đã ghi nhận báo cáo buổi xem phòng.",
                        )
                      }
                      className="mt-3 rounded-lg border border-olive px-4 py-2 text-sm font-bold text-olive disabled:opacity-50"
                    >
                      Báo khách đã đến xem
                    </button>
                  )}
              </div>
            ))}
          </div>
        )}
      </section>
    </Workspace>
  );
}
