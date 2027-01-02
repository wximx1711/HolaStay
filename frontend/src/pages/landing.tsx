import { lazy, Suspense } from "react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, MapPin, ArrowRight } from "lucide-react";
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
  return (
    <div className="mx-auto max-w-6xl px-4">
      <section className="welcome">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-terracotta">
            <MapPin size={17} /> Hòa Lạc và lân cận
          </p>
          <h1 className="my-5 text-4xl font-extrabold leading-[1.13] tracking-tight lg:text-6xl">
            Tìm phòng trọ
            <br />
            <span className="text-terracotta">vừa ngân sách.</span>
          </h1>
          <p className="max-w-md leading-7 text-espresso-muted">
            Xem ảnh, so sánh giá thuê và khám phá tiện ích quanh phòng. Không
            cần đăng nhập.
          </p>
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
          <a
            href="#map"
            className="mr-5 inline-block font-bold text-terracotta underline underline-offset-4"
          >
            Mở bản đồ
          </a>
          <Link
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-terracotta hover:underline"
            to="/rooms"
          >
            Xem tất cả phòng và bộ lọc <ArrowRight size={16} />
          </Link>
        </div>
        {hero ? (
          <Link to={"/rooms/" + hero.id} className="feature">
            <img alt={hero.title} fetchPriority="high" src={cover(hero)} />
            <div>
              <span>{hero.title}</span>
              <strong>
                {rent(hero)}
                {hero.rentVnd != null && " / tháng"}
              </strong>
            </div>
            <ArrowRight aria-label="Xem phòng" />
          </Link>
        ) : (
          <div className="rounded-3xl bg-orange-50 p-8">
            {failed
              ? "Chưa tải được phòng. Mở danh sách để thử lại."
              : rooms
                ? "Hiện chưa có ảnh phòng trống."
                : "Đang tìm phòng trống…"}
          </div>
        )}
      </section>
      <section id="map" className="mb-10">
        <h2 className="text-3xl font-bold">Ở đâu, chơi gì quanh Hòa Lạc?</h2>
        <p className="my-3 text-espresso-muted">
          Phóng gần để xem giá thuê và ảnh phòng. Chọn một vị trí để khám phá
          các điểm đi chơi gần đó.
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
      {picks && picks.length > 0 && (
        <section>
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
    </div>
  );
}
