import { label, message, money } from "../utils/format";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Building2, MapPin } from "lucide-react";
import { api, type PublicRoom } from "../services/api";
import { ErrorBox } from "../components/common";

export function RoomDetail() {
  const { id } = useParams();
  const [room, setRoom] = useState<PublicRoom | null>(null);
  const [error, setError] = useState("");
  const [estimatedKwh, setEstimatedKwh] = useState(100);
  const [estimatedWaterM3, setEstimatedWaterM3] = useState(4);
  useEffect(() => {
    if (id)
      api
        .room(id)
        .then(setRoom)
        .catch((err) => setError(message(err)));
  }, [id]);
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
          <div className="grid h-72 place-items-center rounded-2xl bg-gradient-to-br from-orange-100 to-amber-50 text-terracotta">
            <Building2 size={64} />
            <span className="sr-only">Chưa có ảnh phòng</span>
          </div>
          <h1 className="mt-6 text-3xl font-black">{room.title}</h1>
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
              <strong>{money(room.rentVnd + room.depositVnd)}</strong>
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
            <h2 className="font-bold">Ước tính hàng tháng</h2>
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
              {money(
                room.rentVnd +
                  room.electricityVnd * estimatedKwh +
                  room.waterVnd * estimatedWaterM3 +
                  room.internetVnd +
                  room.serviceVnd +
                  room.parkingVnd,
              )}
            </p>
          </div>
          <p className="mt-5 text-xs leading-5 text-espresso-muted">
            Ước tính dựa trên mức sử dụng bạn nhập; hóa đơn thực tế có thể khác.
            Liên hệ và đặt lịch sẽ mở khi có quy trình lưu yêu cầu trên hệ
            thống.
          </p>
        </aside>
      </div>
    </article>
  );
}
