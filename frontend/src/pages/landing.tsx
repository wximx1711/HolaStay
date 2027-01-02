import { lazy, Suspense } from "react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  ArrowRight,
  ArrowLeft,
  Map,
  SlidersHorizontal,
  Truck,
} from "lucide-react";
import { catalog, cover, rent, type CatalogRoom } from "../services/catalog";
import { RoomCard } from "./discovery";
const RoomMap = lazy(() =>
  import("../components/RoomMap").then((m) => ({ default: m.RoomMap })),
);
export function Landing() {
  const navigate = useNavigate();
  const [results, setResults] = useState<Awaited<ReturnType<typeof catalog>>>();
  const rooms = results?.content;
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const channel = new BroadcastChannel("holastay-map");
    let version = 0;
    function refresh() {
      const id = ++version;
      catalog("")
        .then((data) => {
          if (id === version) {
            setResults(data);
            setFailed(false);
          }
        })
        .catch(() => {
          if (id === version) setFailed(true);
        });
    }
    refresh();
    channel.onmessage = refresh;
    return () => {
      version++;
      channel.close();
    };
  }, []);
  const available = rooms?.filter((r) => r.occupancyStatus === "AVAILABLE");
  const hero =
    available?.find(
      (room) =>
        "reference" in room &&
        room.reference.dataVerified &&
        room.imageIds.length &&
        room.rentVnd != null,
    ) ?? available?.find((room) => room.imageIds.length);
  const candidates = (available ?? [])
    .filter((room) => room !== hero)
    .sort((a, b) => (a.rentVnd ?? Infinity) - (b.rentVnd ?? Infinity));
  const areas = new Set([hero?.area]);
  const picks: CatalogRoom[] = [];
  for (const room of candidates) {
    if (areas.has(room.area)) continue;
    areas.add(room.area);
    picks.push(room);
    if (picks.length === 3) break;
  }
  for (const room of candidates) {
    if (picks.length === 3) break;
    if (!picks.includes(room)) picks.push(room);
  }
  const [slide, setSlide] = useState(0);
  const slides = hero
    ? [
        hero,
        ...candidates
          .filter(
            (r) =>
              r.imageIds.length &&
              r.rentVnd != null &&
              "reference" in r &&
              r.reference.dataVerified,
          )
          .slice(0, 4),
      ]
    : [];
  const current = slides[slide % Math.max(1, slides.length)];
  return (
    <div className="home">
      <section className="showcase" aria-label="Tìm phòng tại Hòa Lạc">
        {current && (
          <img
            key={current.id}
            className="showcase-photo"
            alt={current.title}
            fetchPriority="high"
            src={cover(current)}
          />
        )}
        <div className="showcase-copy">
          <span>
            <MapPin size={16} /> Hòa Lạc · Hà Nội
          </span>
          <h1>
            Tìm phòng trọ
            <br />
            <em>đúng gu bạn.</em>
          </h1>
          <p>
            So sánh giá, xem ảnh và khám phá khu phố trước khi đi xem phòng.
          </p>
        </div>
        {current && (
          <div className="showcase-switch">
            <Link aria-live="polite" to={"/rooms/" + current.id}>
              <span>{current.title}</span>
              <strong>
                {rent(current)}
                {current.rentVnd != null && " /\u00a0tháng"}
              </strong>
              <ArrowRight />
            </Link>
            {slides.length > 1 && (
              <div>
                <button
                  aria-label="Phòng trước"
                  onClick={() =>
                    setSlide((slide + slides.length - 1) % slides.length)
                  }
                >
                  <ArrowLeft />
                </button>
                <span>
                  {(slide % slides.length) + 1} / {slides.length}
                </span>
                <button
                  aria-label="Phòng tiếp theo"
                  onClick={() => setSlide((slide + 1) % slides.length)}
                >
                  <ArrowRight />
                </button>
              </div>
            )}
          </div>
        )}
      </section>
      <div className="search-dock">
        <form
          role="search"
          aria-label="Tìm phòng trọ"
          className="finder"
          onSubmit={(e) => {
            e.preventDefault();
            const q = new URLSearchParams();
            new FormData(e.currentTarget).forEach((v, k) => {
              if (String(v).trim()) q.set(k, String(v).trim());
            });
            navigate("/rooms?" + q);
          }}
        >
          <label>
            Phòng hoặc khu trọ
            <input
              name="keyword"
              type="search"
              maxLength={100}
              placeholder="Ví dụ: Tân Xã"
            />
          </label>
          <label>
            Giá tối đa / tháng
            <select name="maxRent">
              <option value="">Mọi mức giá</option>
              {[2, 2.5, 3, 4, 5].map((n) => (
                <option key={n} value={n * 1000000}>
                  {n.toLocaleString("vi-VN")} triệu
                </option>
              ))}
            </select>
          </label>
          <button>
            <Search size={18} />
            Tìm phòng
          </button>
        </form>
        <div className="home-links">
          <a href="#map">
            <Map size={17} /> Bản đồ
          </a>
          <Link to="/rooms">
            <SlidersHorizontal size={17} /> Tất cả phòng
          </Link>
          <Link to="/moving">
            <Truck size={17} /> Chuyển trọ
          </Link>
        </div>
      </div>
      {failed && (
        <p role="alert">
          Không tải được danh sách phòng.{" "}
          <button
            className="underline"
            onClick={() => window.location.reload()}
          >
            Thử lại
          </button>
        </p>
      )}
      {!results && !failed && <p role="status">Đang tìm phòng…</p>}
      {picks && picks.length > 0 && (
        <section className="home-list">
          <div className="mb-5 flex items-center justify-between gap-2">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Phòng còn trống
            </h2>
            <Link
              className="text-sm font-bold text-terracotta"
              to="/rooms?availableOnly=true"
            >
              Xem thêm →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {picks.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        </section>
      )}
      <section id="map" className="mb-10">
        <h2 className="text-3xl font-bold">Khám phá Hòa Lạc</h2>
        <p className="my-3 text-espresso-muted">
          Chọn ghim để xem phòng, quán cà phê và tiện ích gần đó.
        </p>
        {results ? (
          <Suspense fallback={<p>Đang tải bản đồ…</p>}>
            <RoomMap rooms={results.managed} references={results.references} />
          </Suspense>
        ) : failed ? (
          <Link to="/rooms">Mở danh sách phòng</Link>
        ) : (
          "Đang tải bản đồ…"
        )}
      </section>
    </div>
  );
}
