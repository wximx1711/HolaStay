import type { FormEvent } from "react";
import type { ManagedRoom, Property } from "../services/api";
export function RoomEditor({
  room,
  properties,
  busy,
  onSave,
}: {
  room: ManagedRoom;
  properties?: Property[];
  busy: boolean;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form onSubmit={onSave} className="mt-3 grid gap-3 sm:grid-cols-2">
      {properties ? (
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
      ) : (
        <input type="hidden" name="propertyId" value={room.propertyId} />
      )}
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
            defaultValue={room[key] ?? ""}
            className="mt-1 block w-full rounded-lg border p-2"
          />
        </label>
      ))}
      {room.listingStatus === "APPROVED" && (
        <label className="flex gap-2 text-xs sm:col-span-2">
          <input type="checkbox" required />
          {properties
            ? "Tôi hiểu tin sẽ tạm ẩn và cần Admin duyệt lại."
            : "Thay đổi được công khai ngay và gỡ xác minh hiện tại."}
        </label>
      )}
      <button
        disabled={busy}
        className="rounded-lg bg-terracotta px-4 py-2 text-sm font-bold text-white disabled:opacity-50 sm:col-span-2"
      >
        {properties ? "Lưu bản nháp" : "Lưu thay đổi"}
      </button>
    </form>
  );
}
