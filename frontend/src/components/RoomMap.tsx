import { useEffect, useRef } from "react";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { PublicRoom } from "../services/api";
import { money } from "../utils/format";

const tileUrl =
  import.meta.env.VITE_MAP_TILE_URL ||
  "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

export function RoomMap({ rooms }: { rooms: PublicRoom[] }) {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!container.current) return;
    const located = rooms.filter(
      (room) =>
        room.latitude !== null &&
        room.longitude !== null &&
        Number.isFinite(room.latitude) &&
        Number.isFinite(room.longitude),
    );
    const map = L.map(container.current, { scrollWheelZoom: false }).setView(
      [21.03, 105.56],
      11,
    );
    L.tileLayer(tileUrl, {
      maxZoom: 18,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    const bounds: L.LatLngExpression[] = [];
    for (const room of located) {
      const position: L.LatLngExpression = [
        room.latitude as number,
        room.longitude as number,
      ];
      bounds.push(position);
      const popup = document.createElement("div");
      const title = document.createElement("a");
      title.href = `/rooms/${encodeURIComponent(room.id)}`;
      title.textContent = room.title;
      title.className = "font-bold text-terracotta";
      const price = document.createElement("p");
      price.textContent = `${money(room.rentVnd)}/tháng · ${room.area}`;
      popup.append(title, price);
      L.circleMarker(position, {
        radius: 9,
        color: "#a94f32",
        fillColor: "#c66b49",
        fillOpacity: 0.9,
      })
        .addTo(map)
        .bindPopup(popup);
    }
    if (bounds.length)
      map.fitBounds(L.latLngBounds(bounds), { padding: [35, 35], maxZoom: 14 });
    return () => {
      map.remove();
    };
  }, [rooms]);
  return (
    <section
      aria-label="Bản đồ phòng trọ"
      className="mb-6 overflow-hidden rounded-2xl border border-orange-100 bg-white"
    >
      <div ref={container} className="h-80 w-full sm:h-96" />
      <p className="p-3 text-xs text-espresso-muted">
        Bản đồ chỉ hiển thị phòng trong trang kết quả hiện tại có tọa độ do Chủ
        trọ cung cấp. Dữ liệu mẫu dùng vị trí khu vực gần đúng; hãy xác nhận địa
        chỉ trước khi đi xem.
      </p>
    </section>
  );
}
