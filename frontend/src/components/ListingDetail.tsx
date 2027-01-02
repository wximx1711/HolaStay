import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Navigation,
  PencilLine,
  Images,
} from "lucide-react";
import { request, mediaUrl, type PublicRoom, type Role } from "../services/api";
import {
  asRoom,
  referencePhoto,
  price,
  type RefListing,
} from "../services/catalog";
import { money, label } from "../utils/format";
import places from "./places.json";
import "../listing.css";

type Props = {
  room: PublicRoom | RefListing;
  role?: Role;
  cost?: ReactNode;
  children?: ReactNode;
};
function distance(lat: number, lng: number, p: (typeof places)[number]) {
  const rad = Math.PI / 180;
  const a =
    Math.sin(((lat - p.lat) * rad) / 2) ** 2 +
    Math.cos(lat * rad) *
      Math.cos(p.lat * rad) *
      Math.sin(((lng - p.lng) * rad) / 2) ** 2;
  return Math.round(12742000 * Math.asin(Math.min(1, Math.sqrt(a))));
}
const maps = (lat: number, lng: number) =>
  "https://www.google.com/maps/dir/?api=1&destination=" + lat + "," + lng;
const unknown = "Chưa cập nhật";
export function ListingDetail({ room, role, cost, children }: Props) {
  const ref = "photos" in room;
  const r = ref ? asRoom(room) : room;
  const photos = ref
    ? room.photos.map(referencePhoto)
    : room.imageIds.map((id) => mediaUrl(id));
  const [index, setIndex] = useState(0);
  const [owned, setOwned] = useState(false);
  useEffect(() => {
    if (ref || role !== "LANDLORD") return;
    let active = true;
    request<boolean>("/api/v1/landlord/rooms/" + room.id + "/ownership")
      .then((value) => {
        if (active) setOwned(value);
      })
      .catch(() => {
        if (active) setOwned(false);
      });
    return () => {
      active = false;
    };
  }, [ref, role, room.id]);
  const edit =
    role === "ADMIN"
      ? "/admin?room=" + room.id + (ref ? "#references" : "#inventory")
      : role === "LANDLORD" && owned
        ? "/landlord?room=" + room.id + "#my-rooms"
        : null;
  const lat = ref ? room.lat : room.latitude,
    lng = ref ? room.lng : room.longitude;
  const nearby =
    lat != null && lng != null
      ? places
          .map((p) => ({ ...p, m: distance(lat, lng, p) }))
          .filter((p) => p.m <= 8000)
          .sort((a, b) => a.m - b.m)
          .slice(0, 5)
      : [];
  const capacity = ref ? room.capacity : room.maxOccupancy;
  const facts = [
    ["Loại phòng", ref ? room.category : room.roomType],
    ["Diện tích", room.sizeM2 != null ? room.sizeM2 + " m²" : null],
    ["Sức chứa", capacity ? capacity + " người" : null],
    ...(ref
      ? [
          ["Phòng ngủ", room.bedrooms],
          ["Phòng tắm", room.bathrooms],
        ]
      : []),
  ].filter(([, value]) => value != null && value !== "");
  const amenities = ref
    ? [
        ...new Set(
          room.amenities
            ?.split(/[,;\n]/)
            .map((s) => s.trim())
            .filter(Boolean),
        ),
      ]
    : [];
  return (
    <article className="listing">
      <div className="listing-tools">
        <Link to="/rooms">
          <ArrowLeft size={17} /> Tìm phòng
        </Link>
        {edit && (
          <Link to={edit}>
            <PencilLine size={16} />
            Chỉnh sửa tin
          </Link>
        )}
      </div>
      <h1>{r.title}</h1>
      <div className="listing-meta">
        <MapPin size={17} />
        {ref ? "Hòa Lạc, Hà Nội" : room.address + ", " + room.area}
        <span>{label(r.verificationStatus)}</span>
      </div>
      <div className="listing-layout">
        <div className="listing-main">
          <section className="listing-gallery" aria-label="Ảnh phòng">
            {photos.length ? (
              <>
                <div className="listing-stage">
                  <img
                    src={photos[index]}
                    alt={r.title + " · ảnh " + (index + 1)}
                  />
                  {photos.length > 1 && (
                    <>
                      <button
                        aria-label="Ảnh trước"
                        onClick={() =>
                          setIndex((index + photos.length - 1) % photos.length)
                        }
                      >
                        <ChevronLeft />
                      </button>
                      <button
                        aria-label="Ảnh sau"
                        onClick={() => setIndex((index + 1) % photos.length)}
                      >
                        <ChevronRight />
                      </button>
                    </>
                  )}
                  <span aria-live="polite">
                    <Images size={16} />
                    {index + 1} / {photos.length}
                  </span>
                </div>
                {photos.length > 1 && (
                  <div className="listing-thumbs">
                    {photos.map((src, i) => (
                      <button
                        key={src}
                        aria-label={"Xem ảnh " + (i + 1)}
                        aria-pressed={index === i}
                        onClick={() => setIndex(i)}
                      >
                        <img loading="lazy" src={src} alt="" />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <p>Chưa cập nhật ảnh.</p>
            )}
          </section>
        </div>
        <aside className="listing-price">
          <span data-open={r.occupancyStatus === "AVAILABLE"}>
            {label(r.occupancyStatus)}
          </span>
          <p>Giá thuê mỗi tháng</p>
          <strong>{ref ? price(room) : money(room.rentVnd)}</strong>
          <dl>
            <div>
              <dt>Tiền cọc</dt>
              <dd>
                {room.depositVnd != null ? money(room.depositVnd) : unknown}
              </dd>
            </div>
          </dl>
          <div className="listing-actions">
            {!ref && room.occupancyStatus === "AVAILABLE" && (
              <a href="#visit">Đặt lịch xem phòng</a>
            )}
            {!ref && <a href="#cost">Tính chi phí</a>}
            {lat != null && lng != null && (
              <a target="_blank" rel="noreferrer" href={maps(lat, lng)}>
                <Navigation size={16} />
                Chỉ đường
              </a>
            )}
          </div>
          {ref && (
            <p>
              Tin này chưa hỗ trợ đặt lịch trực tuyến. Phí điện, nước và dịch vụ
              chưa được cung cấp.
            </p>
          )}
        </aside>
        <div className="listing-info">
          <section>
            <h2>Thông tin phòng</h2>
            {facts.length > 0 && (
              <dl>
                {facts.map(([name, value]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {room.description && (
              <p className="whitespace-pre-line">{room.description}</p>
            )}
            {amenities.length > 0 && (
              <>
                <h3>Tiện nghi</h3>
                <ul>
                  {amenities.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </>
            )}
            {!facts.length && !room.description && !amenities.length && (
              <p>Chưa có mô tả chi tiết.</p>
            )}
          </section>
          {nearby.length > 0 && (
            <section>
              <h2>Tiện ích quanh phòng</h2>
              <p>Khoảng cách theo đường thẳng</p>
              {nearby.map((p) => (
                <a
                  className="listing-place"
                  href={maps(p.lat, p.lng)}
                  key={p.name + p.lat}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>
                    {p.icon} {p.name}
                  </span>
                  <b>
                    {p.m < 1000
                      ? p.m + " m"
                      : (p.m / 1000).toLocaleString("vi-VN", {
                          maximumFractionDigits: 1,
                        }) + " km"}{" "}
                    ↗
                  </b>
                </a>
              ))}
            </section>
          )}
        </div>
        {cost && <aside className="listing-cost">{cost}</aside>}
      </div>
      {children}
    </article>
  );
}
