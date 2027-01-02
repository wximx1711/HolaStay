import { label, message } from "../utils/format";
import { lazy, Suspense, useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Images,
  ArrowRight,
  Building2,
  MapPin,
  SlidersHorizontal,
} from "lucide-react";
import { catalog, cover, rent, type CatalogRoom } from "../services/catalog";
import { Empty, ErrorBox } from "../components/common";

const RoomMap = lazy(() =>
  import("../components/RoomMap").then((module) => ({
    default: module.RoomMap,
  })),
);

export function RoomCard({ room }: { room: CatalogRoom }) {
  return (
    <Link
      to={`/rooms/${room.id}`}
      className="room-card group block overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      {room.imageIds.length ? (
        <div className="relative">
          <img
            src={cover(room)}
            alt=""
            className="h-52 w-full object-cover"
            loading="lazy"
          />
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-white">
            <Images size={15} aria-hidden="true" />
            {room.imageIds.length} ảnh
          </span>
        </div>
      ) : (
        <div className="grid h-40 place-items-center bg-gradient-to-br from-orange-100 to-amber-50 text-terracotta">
          <Building2 size={44} />
        </div>
      )}
      <div className="p-5">
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <span
            className={
              room.occupancyStatus === "AVAILABLE"
                ? "rounded-full bg-green-50 px-3 py-1 text-green-800"
                : "rounded-full bg-stone-100 px-3 py-1 text-stone-600"
            }
          >
            {label(room.occupancyStatus)}
          </span>
          {["VERIFIED", "DATA_VERIFIED"].includes(room.verificationStatus) && (
            <span className="rounded-full bg-orange-100 px-3 py-1 text-terracotta">
              {label(room.verificationStatus)}
            </span>
          )}
        </div>
        <h3 className="mt-3 line-clamp-2 text-lg font-bold group-hover:text-terracotta">
          {room.title}
        </h3>
        <p className="mt-2 flex items-center gap-1 text-sm text-espresso-muted">
          <MapPin size={15} />
          {room.area}
          {room.address && " · " + room.address}
        </p>
        <div className="mt-5 flex items-end justify-between border-t border-orange-100 pt-4">
          <div>
            <strong className="text-xl text-terracotta">{rent(room)}</strong>
            <span className="block text-xs text-espresso-muted">
              {room.rentVnd != null && " / tháng"}{" "}
              {room.sizeM2 != null && " · " + room.sizeM2 + " m²"}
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
  const [results, setResults] = useState<Awaited<ReturnType<typeof catalog>>>();
  const total = results?.content.length ?? 0;
  const totalPages = Math.ceil(total / 12);
  const page = Math.min(
    Math.max(0, totalPages - 1),
    Math.max(0, Math.trunc(Number(params.get("page"))) || 0),
  );
  const rooms = results?.content.slice(page * 12, page * 12 + 12) ?? [];
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showMap, setShowMap] = useState(false);
  const [compared, setCompared] = useState<CatalogRoom[]>([]);
  const [keyword, setKeyword] = useState(params.get("keyword") || "");
  const [area, setArea] = useState(params.get("area") || "");
  const [minRent, setMinRent] = useState(params.get("minRent") || "");
  const [maxRent, setMaxRent] = useState(params.get("maxRent") || "");
  const [filterError, setFilterError] = useState("");
  const query = params.toString();
  const filters = new URLSearchParams(query);
  filters.delete("page");
  const search = filters.toString();
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const channel = new BroadcastChannel("holastay-map");
    channel.onmessage = () => setVersion((v) => v + 1);
    return () => channel.close();
  }, []);
  useEffect(() => {
    let active = true;
    catalog(search)
      .then((data) => {
        if (active) {
          setResults(data);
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
  }, [search, version]);
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    if (next.toString() === query) return;
    if (key !== "page") setLoading(true);
    setParams(next);
    if (key === "page") window.scrollTo(0, 0);
  };
  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (minRent && maxRent && Number(minRent) > Number(maxRent)) {
      setFilterError("Giá từ phải nhỏ hơn hoặc bằng giá đến.");
      return;
    }
    setFilterError("");
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries({
      keyword: keyword.trim(),
      area: area.trim(),
      minRent,
      maxRent,
    })) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete("page");
    if (next.toString() === query) return;
    if (next.toString() !== search) setLoading(true);
    setParams(next);
  };
  const toggleCompare = (room: CatalogRoom) => {
    setCompared((current) =>
      current.some((item) => item.id === room.id)
        ? current.filter((item) => item.id !== room.id)
        : current.length < 3
          ? [...current, room]
          : current,
    );
  };
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-widest text-terracotta">
          Hòa Lạc và lân cận
        </p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">
          Khám phá phòng trọ
        </h1>
        <p className="mt-2 text-espresso-muted">
          Chọn tối đa 3 phòng để so sánh giá và diện tích.
        </p>
      </div>
      <form
        onSubmit={applyFilters}
        className="room-filters mb-7 grid gap-3 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6"
      >
        <label className="text-sm font-semibold lg:col-span-2">
          Từ khóa
          <input
            className="mt-1 w-full rounded-lg border border-orange-200 px-3 py-2"
            placeholder="Tên phòng, khu trọ"
            value={keyword}
            maxLength={120}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </label>
        <label className="text-sm font-semibold">
          Khu vực
          <input
            className="mt-1 w-full rounded-lg border border-orange-200 px-3 py-2"
            placeholder="Ví dụ: Tân Xã"
            value={area}
            maxLength={120}
            onChange={(e) => setArea(e.target.value)}
          />
        </label>
        <label className="text-sm font-semibold">
          Giá từ
          <input
            type="number"
            min="0"
            className="mt-1 w-full rounded-lg border border-orange-200 px-3 py-2"
            placeholder="VNĐ / tháng"
            value={minRent}
            onChange={(e) => setMinRent(e.target.value)}
          />
        </label>
        <label className="text-sm font-semibold">
          Giá đến
          <input
            type="number"
            min="0"
            className="mt-1 w-full rounded-lg border border-orange-200 px-3 py-2"
            placeholder="VNĐ / tháng"
            value={maxRent}
            onChange={(e) => setMaxRent(e.target.value)}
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
        <div className="flex flex-col justify-end gap-2 sm:col-span-2 lg:col-span-6 lg:flex-row lg:items-center">
          <button
            type="button"
            className="px-4 py-2 font-semibold text-terracotta hover:underline"
            onClick={() => {
              setKeyword("");
              setArea("");
              setMinRent("");
              setMaxRent("");
              setFilterError("");
              setParams({});
            }}
          >
            Xóa bộ lọc
          </button>
          {filterError && (
            <p role="alert" className="text-sm text-red-700">
              {filterError}
            </p>
          )}
          <button
            type="submit"
            className="rounded-lg bg-terracotta px-5 py-2.5 font-bold text-white"
          >
            Áp dụng bộ lọc
          </button>
        </div>
      </form>
      <div className="mb-4 flex items-center justify-between gap-3 text-sm text-espresso-muted">
        <span role="status" className="inline-flex items-center gap-2">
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
      <button
        type="button"
        onClick={() => setShowMap((value) => !value)}
        className="mb-4 rounded-lg border border-orange-200 bg-white px-4 py-2 text-sm font-bold text-terracotta"
        aria-expanded={showMap}
      >
        {showMap ? "Ẩn bản đồ" : "Xem trên bản đồ"}
      </button>
      {showMap && !error && (
        <Suspense fallback={<p role="status">Đang tải bản đồ...</p>}>
          {results && (
            <RoomMap rooms={results.managed} references={results.references} />
          )}
        </Suspense>
      )}
      {compared.length > 0 && (
        <section
          aria-label="So sánh phòng"
          className="mb-6 overflow-x-auto rounded-2xl border border-orange-100 bg-white p-4"
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">
              So sánh phòng ({compared.length}/3)
            </h2>
            <button
              type="button"
              onClick={() => setCompared([])}
              className="text-sm font-semibold text-terracotta underline"
            >
              Xóa lựa chọn
            </button>
          </div>
          <table className="min-w-[480px] w-full text-left text-sm">
            <thead>
              <tr>
                <th className="p-2">Phòng</th>
                <th className="p-2">Giá/tháng</th>
                <th className="p-2">Diện tích</th>
                <th className="p-2">Tình trạng</th>
                <th className="p-2">Xác minh</th>
                <th className="p-2" />
              </tr>
            </thead>
            <tbody>
              {compared.map((room) => (
                <tr key={room.id} className="border-t border-orange-100">
                  <td className="p-2">
                    <Link
                      to={`/rooms/${room.id}`}
                      className="font-semibold text-terracotta underline"
                    >
                      {room.title}
                    </Link>
                  </td>
                  <td className="p-2">{rent(room)}</td>
                  <td className="p-2">
                    {room.sizeM2 != null ? room.sizeM2 + " m²" : "—"}
                  </td>
                  <td className="p-2">{label(room.occupancyStatus)}</td>
                  <td className="p-2">{label(room.verificationStatus)}</td>
                  <td className="p-2">
                    <button
                      type="button"
                      onClick={() => toggleCompare(room)}
                      aria-label={`Bỏ so sánh ${room.title}`}
                      className="text-terracotta underline"
                    >
                      Bỏ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-espresso-muted">
            Giá niêm yết từ hệ thống; phí sử dụng thực tế xem trong chi tiết
            từng phòng.
          </p>
        </section>
      )}
      {error && (
        <ErrorBox text={error} onRetry={() => window.location.reload()} />
      )}{" "}
      {!loading &&
        !error &&
        (rooms.length ? (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rooms.map((room) => (
                <div key={room.id} className="min-w-0">
                  <RoomCard room={room} />
                  <button
                    type="button"
                    onClick={() => toggleCompare(room)}
                    disabled={
                      compared.length >= 3 &&
                      !compared.some((item) => item.id === room.id)
                    }
                    className="mt-2 min-h-11 w-full rounded-lg border border-orange-200 aria-pressed:bg-terracotta aria-pressed:text-white bg-white px-3 py-2 text-sm font-semibold text-terracotta disabled:opacity-50"
                    aria-pressed={compared.some((item) => item.id === room.id)}
                  >
                    {compared.some((item) => item.id === room.id)
                      ? "Đã chọn so sánh"
                      : "So sánh phòng"}
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-8 flex justify-center gap-3">
              <button
                disabled={page === 0}
                onClick={() => update("page", String(Math.max(0, page - 1)))}
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Trang trước
              </button>
              <span className="self-center">
                {page + 1}/{totalPages}
              </span>
              <button
                disabled={page + 1 >= totalPages}
                onClick={() => update("page", String(page + 1))}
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
