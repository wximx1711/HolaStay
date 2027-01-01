/// <reference types="google.maps" />
import { useState } from "react";
import { useEffect, useRef } from "react";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";
import { mediaUrl, type PublicRoom } from "../services/api";
import { money, label } from "../utils/format";
import places from "./places.json";

const tileUrl =
  import.meta.env.VITE_MAP_TILE_URL ||
  "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
function node<K extends keyof HTMLElementTagNameMap>(tag: K, value: string) {
  const el = document.createElement(tag);
  el.textContent = value;
  return el;
}
function card(group: PublicRoom[], point: L.LatLng) {
  const box = node("div", "");
  box.className = "map-card";
  const list = node("div", "");
  list.className = "map-list";
  for (const room of group) {
    const a = node("a", "");
    a.href = "/rooms/" + encodeURIComponent(room.id);
    if (room.imageIds.length) {
      const img = node("img", "");
      img.src = mediaUrl(room.imageIds[0]);
      img.alt = "";
      a.append(img);
    }
    const info = node("span", room.title);
    info.append(
      node("strong", money(room.rentVnd) + " · " + room.sizeM2 + " m²"),
      node("small", label(room.occupancyStatus) + " · Xem chi tiết →"),
    );
    a.append(info);
    list.append(a);
  }
  box.append(node("b", group.length + " phòng tại vị trí này"), list);
  appendNearby(box, point);
  box.append(directions(point.lat, point.lng));
  return box;
}
function appendNearby(box: HTMLElement, point: L.LatLng) {
  const nearby = places
    .map((p) => ({ ...p, km: point.distanceTo([p.lat, p.lng]) / 1000 }))
    .filter((p) => p.km <= 8)
    .sort((a, b) => a.km - b.km)
    .slice(0, 3);
  if (nearby.length) {
    box.append(node("b", "Tiện ích gần đây · đường chim bay"));
    for (const p of nearby) {
      const link = node(
        "a",
        p.name +
          " · " +
          p.km.toLocaleString("vi-VN", { maximumFractionDigits: 1 }) +
          " km ↗",
      );
      link.href = directions(p.lat, p.lng).href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      box.append(link);
    }
  }
}

import {
  type RefListing,
  referencePhoto,
  referencePath,
} from "../services/catalog";
import { request } from "../services/api";
const recreation = new Set([
  "Cà phê & trà",
  "Giải trí",
  "Nghỉ dưỡng",
  "Công viên & hồ",
  "Thể thao",
  "Văn hóa",
]);
function filterPlaces(category: string) {
  return places.filter((p) =>
    category === "fun"
      ? recreation.has(p.kind)
      : !category || p.kind === category,
  );
}
function placePopup(p: (typeof places)[number]) {
  const box = node("div", "");
  box.className = "map-card";
  box.append(
    node("b", p.icon + " " + p.name),
    node("div", p.kind),
    directions(p.lat, p.lng),
  );
  return box;
}
const region = { south: 20.975, north: 21.06, west: 105.47, east: 105.565 };
const center = { lat: 21.019, lng: 105.519 };
const key = import.meta.env.VITE_GOOGLE_MAPS_BROWSER_KEY;
let ready: Promise<void> | undefined;
function loadGoogle() {
  return (ready ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src =
      "https://maps.googleapis.com/maps/api/js?libraries=marker&language=vi&key=" +
      encodeURIComponent(key);
    script.onload = () => resolve();
    script.onerror = reject;
    document.head.append(script);
  }));
}
function directions(lat: number, lng: number) {
  const a = node("a", "Mở Google Maps ↗");
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.href = "https://www.google.com/maps/search/?api=1&query=" + lat + "," + lng;
  return a;
}
function referencePopup(r: RefListing) {
  const box = node("div", "");
  box.className = "map-card";
  box.append(
    Object.assign(node("a", r.name + " · Xem chi tiết →"), {
      href: "/rooms/ref-" + r.id,
    }),
    node(
      "div",
      r.price
        ? money(r.price) +
            (r.maxPrice && r.maxPrice !== r.price
              ? " – " + money(r.maxPrice)
              : "")
        : "Liên hệ nguồn để xem giá",
    ),
  );

  if (r.photos?.length) {
    const gallery = node("div", "");
    gallery.className = "ref-gallery";
    const img = node("img", "");
    let current = 0;
    const prev = node("button", "‹"),
      next = node("button", "›"),
      counter = node("span", "");
    prev.setAttribute("aria-label", "Ảnh trước");
    next.setAttribute("aria-label", "Ảnh sau");
    function show(i: number) {
      current = (i + r.photos.length) % r.photos.length;
      img.src = referencePhoto(r.photos[current]);
      img.alt = r.name + " · ảnh " + (current + 1);
      counter.textContent = current + 1 + " / " + r.photos.length;
    }
    prev.onclick = () => show(current - 1);
    next.onclick = () => show(current + 1);
    img.loading = "lazy";
    gallery.append(img);
    if (r.photos.length > 1) gallery.append(prev, counter, next);
    show(0);
    box.prepend(gallery);
  }
  if (r.category) box.append(node("div", r.category));
  if (r.capacity) box.append(node("div", "Sức chứa: " + r.capacity + " người"));
  if (r.amenities) box.append(node("small", r.amenities));

  box.append(directions(r.lat, r.lng));
  return box;
}
export function RoomMap({
  rooms,
  references,
}: {
  rooms: PublicRoom[];
  references?: RefListing[];
}) {
  const [external, setExternal] = useState(true);
  const [localRefs, setRefs] = useState<RefListing[]>([]);
  const refs = references ?? localRefs;
  const [failed, setFailed] = useState(false);
  const focusPlace = useRef<(p: (typeof places)[number]) => void>(() => {});
  const [category, setCategory] = useState("");
  const [fallback, setFallback] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const channel = new BroadcastChannel("holastay-map");
    channel.onmessage = () => setVersion((v) => v + 1);
    return () => channel.close();
  }, []);
  useEffect(() => {
    if (!external || references) return;
    const controller = new AbortController();

    request<RefListing[]>(referencePath, { signal: controller.signal })
      .then(setRefs)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [external, version, references]);
  const container = useRef<HTMLDivElement>(null);
  const reset = useRef(() => {});
  useEffect(() => {
    if (!container.current) return;
    const groups = new Map<string, PublicRoom[]>();
    for (const r of rooms) {
      if (
        r.latitude == null ||
        r.longitude == null ||
        !Number.isFinite(r.latitude) ||
        !Number.isFinite(r.longitude) ||
        r.latitude < region.south ||
        r.latitude > region.north ||
        r.longitude < region.west ||
        r.longitude > region.east ||
        Math.abs(r.longitude) > 180
      )
        continue;
      const key = r.latitude + "," + r.longitude;
      groups.set(key, [...(groups.get(key) ?? []), r]);
    }

    const clusters = new Map<string, RefListing[]>();
    for (const item of refs) {
      const id = item.lat + "," + item.lng;
      clusters.set(id, [...(clusters.get(id) ?? []), item]);
    }
    const pins = Array.from(clusters.values(), (items) => ({
      ...items[0],
      items,
    }));
    function popup(pin: (typeof pins)[number]) {
      const list = node("div", "");
      list.style.maxHeight = "min(335px, 45vh)";
      list.style.overflowY = "auto";
      for (const item of pin.items) list.append(referencePopup(item));
      appendNearby(list, L.latLng(pin.lat, pin.lng));
      return list;
    }
    const visible = filterPlaces(category);
    const host = container.current;
    if (key && !fallback) {
      let active = true;
      let dispose = () => {};
      loadGoogle()
        .then(() => {
          if (!active) return;
          const map = new google.maps.Map(host, {
            center,
            zoom: 14,
            mapId: import.meta.env.VITE_GOOGLE_MAP_ID || "DEMO_MAP_ID",
            restriction: { latLngBounds: region, strictBounds: true },
            streetViewControl: false,
            mapTypeControl: false,
          });
          const info = new google.maps.InfoWindow();
          const markers: google.maps.marker.AdvancedMarkerElement[] = [];
          function add(
            position: google.maps.LatLngLiteral,
            title: string,
            symbol: string,
            popup: () => HTMLElement,
            href?: string,
          ) {
            const pin = node("span", symbol);
            pin.className = "google-pin";
            const marker = new google.maps.marker.AdvancedMarkerElement({
              map,
              position,
              title,
              content: pin,
            });
            markers.push(marker);
            marker.addListener("click", () => {
              if (href) return window.location.assign(href);
              info.setContent(popup());
              info.open({ map, anchor: marker });
            });
            return pin;
          }
          for (const group of groups.values()) {
            const first = group[0];
            const position = { lat: first.latitude!, lng: first.longitude! };
            const pin = add(
              position,
              first.title,
              "",
              () => card(group, L.latLng(position)),
              group.length === 1 ? "/rooms/" + first.id : undefined,
            );
            const update = () => {
              pin.textContent =
                (map.getZoom() ?? 14) >= 15
                  ? money(first.rentVnd)
                  : group.length + " phòng";
            };
            update();
            map.addListener("zoom_changed", update);
          }
          focusPlace.current = (p) => {
            const position = { lat: p.lat, lng: p.lng };
            map.setZoom(17);
            map.panTo(position);
            info.close();
            info.setContent(placePopup(p));
            info.setPosition(position);
            info.open({ map });
          };
          for (const p of visible)
            add({ lat: p.lat, lng: p.lng }, p.name, p.icon, () =>
              placePopup(p),
            );
          if (external)
            for (const r of pins)
              add(
                r,
                r.name,
                "◆",
                () => popup(r),
                r.items.length === 1 ? "/rooms/ref-" + r.id : undefined,
              );
          reset.current = () => {
            map.setCenter(center);
            map.setZoom(14);
          };
          dispose = () => {
            info.close();
            markers.forEach((m) => (m.map = null));
            google.maps.event.clearInstanceListeners(map);
            host.replaceChildren();
          };
        })
        .catch(() => {
          if (active) setFallback(true);
        });
      return () => {
        active = false;
        dispose();
      };
    }
    const map = L.map(host, {
      scrollWheelZoom: false,
      minZoom: 11,
      maxBounds: [
        [region.south, region.west],
        [region.north, region.east],
      ],
      maxBoundsViscosity: 1,
    }).setView(center, 14);
    L.tileLayer(tileUrl, {
      maxZoom: 18,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    const bounds = L.latLngBounds([]);
    if (external)
      for (const r of pins) {
        bounds.extend([r.lat, r.lng]);
        const marker = L.circleMarker(r, {
          radius: r.items.length > 1 ? 10 : 7,
          color: "#fff",
          weight: 1,
          fillColor: "#226060",
          fillOpacity: 1,
        })
          .bindTooltip(
            node(
              "span",
              r.items.length > 1
                ? r.items.length + " phòng · Chọn để xem"
                : r.name,
            ),
          )
          .addTo(map);
        const element = marker.getElement();
        if (element) {
          element.setAttribute("tabindex", "0");
          element.setAttribute("role", "button");
          element.setAttribute(
            "aria-label",
            r.items.length > 1
              ? r.items.length + " phòng tại " + r.name
              : r.name,
          );
          element.setAttribute("data-listing", String(r.id));
          element.addEventListener("keydown", (e) => {
            if (
              e instanceof KeyboardEvent &&
              (e.key === "Enter" || e.key === " ")
            ) {
              e.preventDefault();
              marker.fire("click", { latlng: marker.getLatLng() });
            }
          });
        }
        if (r.items.length === 1)
          marker.on("click", () =>
            window.location.assign("/rooms/ref-" + r.id),
          );
        else marker.bindPopup(() => popup(r));
      }

    const attractions = L.layerGroup().addTo(map);
    focusPlace.current = (p) => {
      const point = L.latLng(p.lat, p.lng);
      if (!map.hasLayer(attractions)) attractions.addTo(map);
      map.setView(point, 17, { animate: false });
      L.popup().setLatLng(point).setContent(placePopup(p)).openOn(map);
    };
    for (const p of visible) {
      L.marker([p.lat, p.lng], {
        title: p.name,
        zIndexOffset: category ? 1000 : -500,
        icon: L.divIcon({
          className: "poi-pin",
          html: p.icon,
          iconSize: [26, 26],
        }),
      })
        .bindTooltip(p.name)
        .bindPopup(() => placePopup(p))
        .addTo(attractions);
    }
    L.control
      .layers(
        {},
        { "Tiện ích": attractions },
        { collapsed: false, position: "bottomleft" },
      )
      .addTo(map);
    for (const group of groups.values()) {
      group.sort((a, b) => a.rentVnd - b.rentVnd);
      const first = group[0];
      const point = L.latLng(first.latitude!, first.longitude!);
      bounds.extend(point);
      const icon = () => {
        const close = map.getZoom() >= 13;
        const content = node(
          "span",
          close
            ? (group.length > 1 ? "Từ " : "") + money(first.rentVnd)
            : group.length + " phòng",
        );
        if (close && first.imageIds.length) {
          const img = node("img", "");
          img.src = mediaUrl(first.imageIds[0]);
          img.alt = "";
          content.prepend(img);
        }
        return L.divIcon({
          className: "rent-pin",
          html: content,
          iconSize: close ? [162, 44] : [82, 30],
          iconAnchor: close ? [81, 46] : [41, 32],
        });
      };
      const marker = L.marker(point, {
        title: first.area + " · " + group.length + " phòng",
        icon: icon(),
      }).addTo(map);
      if (group.length === 1)
        marker.on("click", () => window.location.assign("/rooms/" + first.id));
      else
        marker.bindPopup(() => card(group, point), {
          minWidth: 244,
          maxWidth: 270,
          offset: [0, -30],
        });
      map.on("zoomend", () => marker.setIcon(icon()));
    }
    reset.current = () => {
      map.closePopup();
      if (bounds.isValid())
        map.fitBounds(bounds, { padding: [52, 56], maxZoom: 14 });
      else map.setView(center, 14);
    };
    reset.current();
    const resize = new ResizeObserver(() => map.invalidateSize());
    resize.observe(container.current);
    return () => {
      resize.disconnect();
      map.remove();
    };
  }, [rooms, category, external, refs, fallback]);
  return (
    <section className="explore-map" aria-label="Bản đồ phòng trọ">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <span>
          <b>Khám phá quanh phòng</b>
          <br />
          Hòa Lạc · Ghim nâu là phòng HolaStay
        </span>
        <button
          className="rounded-full border px-3 py-2 font-semibold"
          onClick={() => reset.current()}
        >
          Xem toàn vùng
        </button>
      </div>
      <div className="flex flex-wrap gap-3 px-4 pb-3">
        <select
          aria-label="Loại tiện ích"
          className="rounded-lg border p-2"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">Tất cả tiện ích</option>
          <option value="fun">Vui chơi & thư giãn</option>
          {[...new Set(places.map((p) => p.kind))].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <select
          aria-label="Đến địa điểm"
          className="min-w-0 max-w-full rounded-lg border p-2"
          value=""
          onChange={(e) => {
            const p = places.find(
              (item) => String(places.indexOf(item)) === e.target.value,
            );
            if (p) focusPlace.current(p);
          }}
        >
          <option value="">
            Đến địa điểm ({filterPlaces(category).length})
          </option>
          {filterPlaces(category)
            .sort((a, b) => a.name.localeCompare(b.name, "vi"))
            .map((p) => (
              <option key={places.indexOf(p)} value={places.indexOf(p)}>
                {p.icon} {p.name}
              </option>
            ))}
        </select>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={external}
            onChange={(e) => {
              setFailed(false);
              setExternal(e.target.checked);
            }}
          />
          Phòng theo khu vực {external && "(" + refs.length + ")"}
        </label>
        {failed && external && (
          <span role="alert">Không tải được phòng theo khu vực</span>
        )}
      </div>
      <div ref={container} className="map-surface" />
      <p className="p-4 text-xs leading-5">
        Hiển thị phòng có tọa độ trong kết quả đang xem. Vị trí phòng mẫu chỉ
        mang tính minh họa. Khoảng cách ước tính theo đường thẳng. Nguồn địa
        điểm © OpenStreetMap và Đi Câu Cá. Một số sân, hồ bơi và thư viện thuộc
        khuôn viên riêng, hãy kiểm tra quyền vào trước khi đến. Nhấn vào ghim để
        xem phòng.
      </p>
    </section>
  );
}
