import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Room } from '../../types/room';
import { formatCurrency, formatShortPrice } from '../../utils/formatters';
import { getDefaultEstimatedTotal } from '../../utils/calculator';
import { GraduationCap } from 'lucide-react';

interface InteractiveMapProps {
  rooms: Room[];
  selectedRoomId?: string;
  onSelectRoom?: (roomId: string) => void;
  height?: string;
}

const FPTU_COORDINATES: [number, number] = [21.0132, 105.5270];
const VNU_COORDINATES: [number, number] = [21.0045, 105.5180];

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  rooms,
  selectedRoomId,
  onSelectRoom,
  height = '500px',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Initialize Leaflet Map centered around FPT University Hòa Lạc
      const map = L.map(mapContainerRef.current, {
        center: FPTU_COORDINATES,
        zoom: 14,
        zoomControl: false,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18,
      }).addTo(map);

      // Special Marker for FPT University Hòa Lạc Campus
      const fptIcon = L.divIcon({
        className: 'custom-fpt-marker',
        html: `
          <div style="
            background: #963C08;
            color: #FFF8EC;
            font-size: 11px;
            font-weight: 700;
            padding: 4px 8px;
            border-radius: 9999px;
            box-shadow: 0 4px 12px rgba(150, 60, 8, 0.4);
            display: flex;
            align-items: center;
            gap: 4px;
            white-space: nowrap;
            border: 2px solid #FFF8EC;
          ">
            <span>🎓 ĐH FPT Hòa Lạc</span>
          </div>
        `,
        iconSize: [130, 30],
        iconAnchor: [65, 15],
      });

      L.marker(FPTU_COORDINATES, { icon: fptIcon })
        .addTo(map)
        .bindPopup(`
          <div style="padding: 10px; font-family: inherit; background: #FFF8EC; border-radius: 8px;">
            <strong style="color: #963C08; font-size: 13px;">Khuôn viên Đại học FPT Hòa Lạc</strong>
            <p style="margin: 4px 0 0; font-size: 11px; color: #5C4533;">
              Khu CNC Hòa Lạc, Thạch Thất, Hà Nội. Điểm mốc tính khoảng cách chuẩn HolaStay.
            </p>
          </div>
        `);

      // Special Marker for VNU-Hola Campus
      const vnuIcon = L.divIcon({
        className: 'custom-vnu-marker',
        html: `
          <div style="
            background: #606439;
            color: #FFF8EC;
            font-size: 11px;
            font-weight: 700;
            padding: 4px 8px;
            border-radius: 9999px;
            box-shadow: 0 4px 12px rgba(96, 100, 57, 0.4);
            display: flex;
            align-items: center;
            gap: 4px;
            white-space: nowrap;
            border: 2px solid #FFF8EC;
          ">
            <span>🏛️ ĐHQG Hà Nội (VNU)</span>
          </div>
        `,
        iconSize: [140, 30],
        iconAnchor: [70, 15],
      });

      L.marker(VNU_COORDINATES, { icon: vnuIcon })
        .addTo(map)
        .bindPopup(`
          <div style="padding: 10px; font-family: inherit; background: #FFF8EC; border-radius: 8px;">
            <strong style="color: #606439; font-size: 13px;">Đại học Quốc gia Hà Nội (VNU Hòa Lạc)</strong>
            <p style="margin: 4px 0 0; font-size: 11px; color: #5C4533;">
              Đô thị ĐHQGHN tại Hòa Lạc, Thạch Thất, Hà Nội.
            </p>
          </div>
        `);

      const markersGroup = L.layerGroup().addTo(map);
      markersLayerRef.current = markersGroup;
      mapInstanceRef.current = map;
    }

    return () => {
      // Map cleanup on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update room markers when rooms or selection changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    rooms.forEach(room => {
      const isSelected = selectedRoomId === room.id;
      const estimatedTotal = getDefaultEstimatedTotal(room);

      // Custom sleek pill icon
      const roomIcon = L.divIcon({
        className: 'custom-room-marker',
        html: `
          <div style="
            background: ${isSelected ? '#963C08' : '#24150D'};
            color: #FFF8EC;
            font-size: 11px;
            font-weight: 700;
            padding: 4px 8px;
            border-radius: 8px;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.25);
            display: flex;
            align-items: center;
            gap: 4px;
            white-space: nowrap;
            border: 2px solid ${isSelected ? '#E87916' : '#FFF8EC'};
            transform: scale(${isSelected ? 1.15 : 1});
            transition: all 0.2s ease;
            cursor: pointer;
          ">
            <span>${formatShortPrice(room.baseRent)}</span>
            <span style="background: rgba(232, 121, 22, 0.25); font-size: 9px; padding: 1px 4px; border-radius: 4px; color: #FFA756;">
              ${room.distanceToFptKm}km
            </span>
          </div>
        `,
        iconSize: [85, 30],
        iconAnchor: [42, 15],
      });

      const marker = L.marker(room.coordinates, { icon: roomIcon }).addTo(markersGroup);

      // Popup content with preview
      const popupHtml = `
        <div style="width: 240px; font-family: inherit; background: #FFF8EC; border-radius: 12px; overflow: hidden;">
          <img
            src="${room.thumbnail}"
            alt="${room.title}"
            onerror="this.src='https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?auto=format&fit=crop&w=600&q=80'"
            style="width: 100%; height: 120px; object-fit: cover; display: block;"
          />
          <div style="padding: 12px;">
            <div style="font-size: 10px; color: #963C08; font-weight: 700; text-transform: uppercase;">
              ${room.area} • Cách FPT ${room.distanceToFptKm} km
            </div>
            <div style="font-weight: 700; font-size: 13px; color: #382619; margin: 4px 0; line-height: 1.3;">
              ${room.title}
            </div>
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin: 8px 0;">
              <div>
                <span style="font-size: 10px; color: #7A604D; display: block;">Tiền phòng:</span>
                <strong style="color: #382619; font-size: 14px;">${formatCurrency(room.baseRent)}</strong>
              </div>
              <div style="text-align: right;">
                <span style="font-size: 10px; color: #E87916; display: block; font-weight: 600;">HolaCost trọn gói:</span>
                <strong style="color: #E87916; font-size: 13px;">~${formatShortPrice(estimatedTotal)}</strong>
              </div>
            </div>
            <a
              href="/rooms/${room.id}"
              style="
                display: block;
                text-align: center;
                background: #963C08;
                color: #FFF8EC;
                text-decoration: none;
                font-size: 11px;
                font-weight: 600;
                padding: 6px 10px;
                border-radius: 8px;
                margin-top: 8px;
              "
            >
              Xem chi tiết phòng
            </a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);

      marker.on('click', () => {
        if (onSelectRoom) {
          onSelectRoom(room.id);
        }
      });
    });

    // If selectedRoomId is set, fly to it
    if (selectedRoomId) {
      const selected = rooms.find(r => r.id === selectedRoomId);
      if (selected) {
        map.flyTo(selected.coordinates, 15, { duration: 1 });
      }
    }
  }, [rooms, selectedRoomId, onSelectRoom]);

  const resetView = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(FPTU_COORDINATES, 14);
    }
  };

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#ECCB9D] shadow-md group">
      {/* Map DOM node */}
      <div ref={mapContainerRef} style={{ height }} className="w-full z-10" />

      {/* Floating map legend / reset control */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-2">
        <button
          onClick={resetView}
          className="bg-[#FFF8EC]/95 backdrop-blur-md text-[#382619] text-xs font-semibold px-3 py-1.5 rounded-xl shadow-md border border-[#ECCB9D] hover:bg-[#F5DDB9]/40 flex items-center gap-1.5 transition-all"
        >
          <GraduationCap className="w-4 h-4 text-terracotta" />
          <span>Về tâm ĐH FPT</span>
        </button>
      </div>

      <div className="absolute bottom-3 left-3 z-20 bg-[#24150D]/90 backdrop-blur-md text-[#FFF8EC] text-[11px] px-3 py-1.5 rounded-xl border border-[#523824] pointer-events-none flex items-center gap-2 shadow-lg">
        <span className="w-2 h-2 rounded-full bg-warm-orange animate-pulse" />
        <span>Đang hiển thị {rooms.length} phòng trọ quanh Hòa Lạc</span>
      </div>
    </div>
  );
};
