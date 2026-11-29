import { label, message, money } from "../utils/format";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Building2, MapPin, SlidersHorizontal } from "lucide-react";
import { api, mediaUrl, type PublicRoom } from "../services/api";
import { Empty, ErrorBox } from "../components/common";

export function RoomCard({ room }: { room: PublicRoom }) {
  return (
    <Link
      to={`/rooms/${room.id}`}
      className="group overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      {room.imageIds.length ? (
        <img
          src={mediaUrl(room.imageIds[0])}
          alt={`Ảnh ${room.title}`}
          className="h-40 w-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="grid h-40 place-items-center bg-gradient-to-br from-orange-100 to-amber-50 text-terracotta">
          <Building2 size={44} />
        </div>
      )}
      <div className="p-5">
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <span className="rounded-full bg-olive-bg px-3 py-1 text-olive">
            {label(room.occupancyStatus)}
          </span>
          {room.verificationStatus === "VERIFIED" && (
            <span className="rounded-full bg-orange-100 px-3 py-1 text-terracotta">
              Đã xác minh
            </span>
          )}
        </div>
        <h3 className="mt-3 line-clamp-2 text-lg font-bold group-hover:text-terracotta">
          {room.title}
        </h3>
        <p className="mt-2 flex items-center gap-1 text-sm text-espresso-muted">
          <MapPin size={15} />
          {room.area} · {room.address}
        </p>
        <div className="mt-5 flex items-end justify-between border-t border-orange-100 pt-4">
          <div>
            <strong className="text-xl text-terracotta">
              {money(room.rentVnd)}
            </strong>
            <span className="block text-xs text-espresso-muted">
              / tháng · {room.sizeM2} m²
            </span>
          </div>
          <ArrowRight size={20} className="text-terracotta" />
        </div>
      </div>
    </Link>
  );
}

export function Discovery() {
  const [params, setParams] = useSearchParams();
  const [rooms, setRooms] = useState<PublicRoom[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const query = params.toString();
  useEffect(() => {
    let active = true;
    api
      .rooms(new URLSearchParams(query))
      .then((data) => {
        if (active) {
          setRooms(data.content);
          setTotal(data.page.totalElements);
          setTotalPages(data.page.totalPages);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(message(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query]);
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setLoading(true);
    setParams(next);
  };
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-widest text-terracotta">
          HolaSearch
        </p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">
          Khám phá phòng trọ
        </h1>
        <p className="mt-2 text-espresso-muted">
          Chỉ hiển thị tin đã được duyệt và đang công khai.
        </p>
      </div>
      <div className="mb-7 grid gap-3 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <label className="text-sm font-semibold lg:col-span-2">
          Từ khóa
          <input
            className="mt-1 w-full rounded-lg border border-orange-200 px-3 py-2"
            placeholder="Tên phòng, khu trọ"
            value={params.get("keyword") || ""}
            onChange={(e) => update("keyword", e.target.value)}
          />
        </label>
        <label className="text-sm font-semibold">
          Khu vực
          <input
            className="mt-1 w-full rounded-lg border border-orange-200 px-3 py-2"
            placeholder="Ví dụ: Tân Xã"
            value={params.get("area") || ""}
            onChange={(e) => update("area", e.target.value)}
          />
        </label>
        <label className="text-sm font-semibold">
          Giá tối đa
          <input
            type="number"
            min="0"
            className="mt-1 w-full rounded-lg border border-orange-200 px-3 py-2"
            placeholder="VNĐ / tháng"
            value={params.get("maxRent") || ""}
            onChange={(e) => update("maxRent", e.target.value)}
          />
        </label>
        <label className="flex items-end gap-2 pb-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={params.get("availableOnly") === "true"}
            onChange={(e) =>
              update("availableOnly", e.target.checked ? "true" : "")
            }
          />{" "}
          Chỉ phòng còn trống
        </label>
      </div>
      <div className="mb-4 flex items-center justify-between gap-3 text-sm text-espresso-muted">
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal size={16} />
          {loading ? "Đang tải..." : `${total} phòng phù hợp`}
        </span>
        <label className="font-semibold">
          Sắp xếp{" "}
          <select
            value={params.get("sort") || "newest"}
            onChange={(event) => update("sort", event.target.value)}
            className="ml-2 rounded-lg border border-orange-200 bg-white px-2 py-1"
          >
            <option value="newest">Mới nhất</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
          </select>
        </label>
      </div>
      {error && (
        <ErrorBox text={error} onRetry={() => window.location.reload()} />
      )}{" "}
      {!loading &&
        !error &&
        (rooms.length ? (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
            <div className="mt-8 flex justify-center gap-3">
              <button
                disabled={
                  !params.has("page") || Number(params.get("page")) === 0
                }
                onClick={() =>
                  update(
                    "page",
                    String(Math.max(0, Number(params.get("page")) - 1)),
                  )
                }
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Trang trước
              </button>
              <button
                disabled={Number(params.get("page") || 0) + 1 >= totalPages}
                onClick={() =>
                  update("page", String(Number(params.get("page") || 0) + 1))
                }
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Trang sau
              </button>
            </div>
          </>
        ) : (
          <Empty text="Chưa có phòng phù hợp. Hãy thử thay đổi bộ lọc." />
        ))}
    </div>
  );
}
