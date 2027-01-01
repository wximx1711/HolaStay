import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { request } from "../services/api";
import {
  referencePath,
  referencePhoto,
  price,
  asRoom,
  type RefListing,
} from "../services/catalog";
import { label, message } from "../utils/format";
import { ErrorBox } from "../components/common";
import places from "../components/places.json";
import { latLng } from "leaflet";

export function ReferenceDetail({ id }: { id: string }) {
  const [room, setRoom] = useState<RefListing>();
  const [error, setError] = useState("");
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    request<RefListing>(referencePath + "/" + encodeURIComponent(id), {
      signal: controller.signal,
    })
      .then(setRoom)
      .catch((e) => {
        if (!controller.signal.aborted) setError(message(e));
      });
    return () => controller.abort();
  }, [id]);
  if (error)
    return <ErrorBox text={error} onRetry={() => window.location.reload()} />;
  if (!room)
    return (
      <p role="status" className="p-8">
        Đang tải thông tin phòng…
      </p>
    );
  const { photos, name, lat, lng } = room;
  const item = asRoom(room);
  const nearby = places
    .map((p) => ({
      ...p,
      meters: Math.round(latLng(lat, lng).distanceTo([p.lat, p.lng])),
    }))
    .sort((a, b) => a.meters - b.meters)
    .slice(0, 5);
  return (
    <article className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/rooms" className="font-semibold text-terracotta">
        ← Tìm phòng
      </Link>
      <h1 className="my-5 break-words text-3xl font-black">{name}</h1>
      <div className="grid gap-6 lg:grid-cols-5">
        <section aria-label="Ảnh phòng" className="min-w-0 lg:col-span-3">
          {photos.length > 0 ? (
            <>
              <div className="relative overflow-hidden rounded-2xl bg-stone-900">
                <img
                  className="h-[min(58vh,520px)] w-full object-contain"
                  src={referencePhoto(photos[index])}
                  alt={name + " · ảnh " + (index + 1)}
                />
                {photos.length > 1 && (
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between">
                    <button
                      className="size-11 rounded-full bg-white text-2xl"
                      aria-label="Ảnh trước"
                      onClick={() =>
                        setIndex((index + photos.length - 1) % photos.length)
                      }
                    >
                      ‹
                    </button>
                    <span
                      aria-live="polite"
                      className="rounded-full bg-black/70 px-3 py-1 text-white"
                    >
                      {index + 1} / {photos.length}
                    </span>
                    <button
                      className="size-11 rounded-full bg-white text-2xl"
                      aria-label="Ảnh sau"
                      onClick={() => setIndex((index + 1) % photos.length)}
                    >
                      ›
                    </button>
                  </div>
                )}
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                {photos.map((photo, i) => (
                  <button
                    key={photo}
                    aria-label={"Xem ảnh " + (i + 1)}
                    aria-pressed={i === index}
                    onClick={() => setIndex(i)}
                    className="overflow-hidden rounded-xl aria-pressed:ring-2 aria-pressed:ring-terracotta"
                  >
                    <img
                      className="aspect-square w-full object-cover"
                      loading="lazy"
                      alt=""
                      src={referencePhoto(photo)}
                    />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p>Chưa cập nhật ảnh.</p>
          )}
        </section>
        <section className="space-y-5 rounded-2xl border border-orange-100 bg-white p-5 lg:col-span-2">
          <div className="font-semibold text-terracotta">
            {label(item.verificationStatus)} · {label(item.occupancyStatus)}
          </div>
          <p className="text-2xl font-bold">
            {price(room)}
            {room.price != null && <small> / tháng</small>}
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              room.category,
              room.capacity && room.capacity + " người",
              room.bedrooms && room.bedrooms + " phòng ngủ",
              room.bathrooms && room.bathrooms + " phòng tắm",
              ...(room.amenities?.split(",") ?? []),
            ]
              .filter(Boolean)
              .map((v, i) => (
                <span
                  key={i}
                  className="rounded-xl bg-orange-50 px-3 py-2 text-sm"
                >
                  {v}
                </span>
              ))}
          </div>
          <a
            className="block rounded-xl bg-terracotta p-3 text-center font-bold text-white"
            href={
              "https://www.google.com/maps/dir/?api=1&destination=" +
              lat +
              "," +
              lng
            }
            target="_blank"
            rel="noreferrer"
          >
            Chỉ đường trên Google Maps ↗
          </a>
          <h2 className="font-bold">Gần phòng · khoảng cách đường thẳng</h2>
          <ul>
            {nearby.map((p) => (
              <li
                key={p.name + p.lat}
                className="flex justify-between gap-2 border-b border-orange-100 py-2 text-sm"
              >
                <span>{p.name}</span>
                <span className="shrink-0">{p.meters} m</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
