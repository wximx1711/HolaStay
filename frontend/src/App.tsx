import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Home,
  LogOut,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import {
  api,
  ApiError,
  type Account,
  type ManagedRoom,
  type Property,
  type PublicRoom,
} from "./services/api";

const money = (value: number) =>
  new Intl.NumberFormat("vi-VN").format(value) + " ₫";
const statusLabel: Record<string, string> = {
  AVAILABLE: "Còn phòng",
  RESERVED: "Đã đặt chỗ",
  OCCUPIED: "Đã thuê",
  UNAVAILABLE: "Tạm ngưng",
  DRAFT: "Bản nháp",
  PENDING_REVIEW: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Bị từ chối",
  SUSPENDED: "Tạm ngưng",
  ARCHIVED: "Đã lưu trữ",
  UNVERIFIED: "Chưa xác minh",
  VERIFIED: "Đã xác minh",
};
const label = (value: string) => statusLabel[value] || value;
const message = (error: unknown) =>
  error instanceof Error ? error.message : "Đã xảy ra lỗi. Vui lòng thử lại.";

function Brand({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2 text-xl font-black tracking-tight ${inverted ? "text-soft-ivory" : "text-espresso-dark"}`}
    >
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-terracotta text-soft-ivory">
        <Home size={20} />
      </span>
      <span>
        Hola<span className="text-warm-orange">Stay</span>
      </span>
    </Link>
  );
}

function Layout({
  account,
  onLogout,
}: {
  account: Account | null;
  onLogout: () => Promise<void>;
}) {
  return (
    <div className="min-h-screen bg-soft-ivory-light text-dark-espresso">
      <header className="sticky top-0 z-20 border-b border-orange-100 bg-soft-ivory-light/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Brand />
          <nav
            aria-label="Điều hướng chính"
            className="flex items-center gap-2 text-sm font-semibold sm:gap-5"
          >
            <NavLink
              to="/rooms"
              className={({ isActive }) =>
                isActive ? "text-terracotta" : "hover:text-terracotta"
              }
            >
              Tìm phòng
            </NavLink>
            {account && (
              <NavLink
                to={account.role === "ADMIN" ? "/admin" : "/landlord"}
                className={({ isActive }) =>
                  isActive ? "text-terracotta" : "hover:text-terracotta"
                }
              >
                Quản lý
              </NavLink>
            )}
            {account ? (
              <button
                onClick={onLogout}
                className="inline-flex items-center gap-1 rounded-xl border border-orange-200 px-3 py-2 hover:bg-orange-50"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            ) : (
              <Link
                to="/login"
                className="rounded-xl bg-terracotta px-4 py-2 text-white hover:bg-terracotta-hover"
              >
                Đăng nhập
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/rooms" element={<Discovery />} />
          <Route path="/rooms/:id" element={<RoomDetail />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route
            path="/landlord"
            element={
              account?.role === "LANDLORD" ? (
                <LandlordDashboard />
              ) : (
                <AccessGate account={account} />
              )
            }
          />
          <Route
            path="/admin"
            element={
              account?.role === "ADMIN" ? (
                <AdminDashboard />
              ) : (
                <AccessGate account={account} />
              )
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="mt-16 border-t border-orange-100 bg-espresso-dark px-4 py-8 text-center text-sm text-orange-100">
        <Brand inverted />
        <p className="mt-3">Tìm trọ rõ ràng, sống ở Hòa Lạc dễ dàng.</p>
        <p className="mt-1 text-orange-200">
          Thông tin xác minh chỉ hiển thị khi đã được kiểm tra.
        </p>
      </footer>
    </div>
  );
}

function Landing() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    navigate(`/rooms?keyword=${encodeURIComponent(keyword.trim())}`);
  };
  return (
    <>
      <section className="bg-espresso-dark px-4 py-20 text-soft-ivory sm:py-28">
        <div className="mx-auto max-w-5xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/10 px-4 py-2 text-sm text-orange-200">
            <ShieldCheck size={16} /> Phòng trọ Hòa Lạc, thông tin rõ ràng
          </div>
          <h1 className="max-w-3xl text-4xl font-black leading-tight sm:text-6xl">
            Tìm nơi ở phù hợp.
            <br />
            <span className="text-warm-orange">Biết giá trước khi đi xem.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-orange-100">
            Khám phá phòng theo khu vực, giá thuê và tình trạng còn phòng. Mỗi
            tin đăng hiển thị trạng thái kiểm duyệt và xác minh riêng biệt.
          </p>
          <form
            onSubmit={submit}
            className="mt-9 flex max-w-2xl gap-2 rounded-2xl bg-white p-2 text-dark-espresso"
          >
            <label className="sr-only" htmlFor="hero-search">
              Tìm phòng trọ
            </label>
            <input
              id="hero-search"
              className="min-w-0 flex-1 px-3 outline-none"
              placeholder="Tên phòng hoặc khu trọ..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            <button className="inline-flex items-center gap-2 rounded-xl bg-warm-orange px-5 py-3 font-bold text-white hover:bg-warm-orange-hover">
              <Search size={18} /> Tìm phòng
            </button>
          </form>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-5 px-4 py-14 md:grid-cols-3">
        {[
          [
            Search,
            "Tìm đúng phòng",
            "Lọc theo khu vực, mức giá và tình trạng còn phòng.",
          ],
          [
            BadgeCheck,
            "Xác minh rõ ràng",
            "Chỉ phòng đã kiểm tra mới được gắn trạng thái xác minh.",
          ],
          [
            Building2,
            "Chủ trọ tự quản lý",
            "Tin đăng được gửi duyệt trước khi xuất hiện công khai.",
          ],
        ].map(([Icon, title, desc]) => (
          <div
            key={title as string}
            className="rounded-2xl border border-orange-100 bg-white p-7 shadow-sm"
          >
            <Icon className="text-terracotta" />
            <h2 className="mt-4 text-xl font-bold">{title as string}</h2>
            <p className="mt-2 text-sm leading-6 text-espresso-muted">
              {desc as string}
            </p>
          </div>
        ))}
      </section>
    </>
  );
}

function RoomCard({ room }: { room: PublicRoom }) {
  return (
    <Link
      to={`/rooms/${room.id}`}
      className="group overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="grid h-40 place-items-center bg-gradient-to-br from-orange-100 to-amber-50 text-terracotta">
        <Building2 size={44} />
      </div>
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

function Discovery() {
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
          setTotal(data.totalElements);
          setTotalPages(data.totalPages);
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

function RoomDetail() {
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

function AuthPage({ mode }: { mode: "login" | "register" }) {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const account =
        mode === "register"
          ? await api.register(
              String(data.get("email")),
              String(data.get("password")),
              String(data.get("displayName")),
            )
          : await api.login(
              String(data.get("email")),
              String(data.get("password")),
            );
      if (mode === "register") navigate("/login?registered=1");
      else {
        window.dispatchEvent(new Event("holastay:auth"));
        navigate(account.role === "ADMIN" ? "/admin" : "/landlord");
      }
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-orange-100 bg-white p-7 shadow-sm">
        <h1 className="text-3xl font-black">
          {mode === "login" ? "Đăng nhập" : "Đăng ký chủ trọ"}
        </h1>
        <p className="mt-2 text-sm text-espresso-muted">
          {mode === "login"
            ? "Truy cập trang quản lý bằng tài khoản của bạn."
            : "Tạo tài khoản để đăng tin và quản lý phòng."}
        </p>
        {new URLSearchParams(location.search).has("registered") && (
          <p className="mt-4 rounded-lg bg-olive-bg p-3 text-sm text-olive">
            Đăng ký thành công. Hãy đăng nhập.
          </p>
        )}
        {error && (
          <div className="mt-4">
            <ErrorBox text={error} />
          </div>
        )}
        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === "register" && (
            <Field name="displayName" label="Tên hiển thị" required />
          )}
          <Field name="email" label="Email" type="email" required />
          <Field
            name="password"
            label="Mật khẩu"
            type="password"
            minLength={mode === "register" ? 12 : undefined}
            required
          />
          <button
            disabled={busy}
            className="w-full rounded-xl bg-terracotta px-4 py-3 font-bold text-white disabled:opacity-50"
          >
            {busy
              ? "Đang xử lý..."
              : mode === "login"
                ? "Đăng nhập"
                : "Tạo tài khoản"}
          </button>
        </form>
        <p className="mt-5 text-sm">
          {mode === "login" ? (
            <>
              Chưa có tài khoản?{" "}
              <Link to="/register" className="font-bold text-terracotta">
                Đăng ký chủ trọ
              </Link>
            </>
          ) : (
            <>
              Đã có tài khoản?{" "}
              <Link to="/login" className="font-bold text-terracotta">
                Đăng nhập
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

function Field({
  name,
  label: fieldLabel,
  type = "text",
  required = false,
  minLength,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  minLength?: number;
}) {
  return (
    <label className="block text-sm font-semibold">
      {fieldLabel}
      <input
        name={name}
        type={type}
        required={required}
        minLength={minLength}
        className="mt-1 block w-full rounded-lg border border-orange-200 px-3 py-2.5 outline-none focus:border-terracotta"
      />
    </label>
  );
}
function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center text-espresso-muted">
      {text}
    </div>
  );
}
function ErrorBox({ text, onRetry }: { text: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
    >
      {text}
      {onRetry && (
        <button onClick={onRetry} className="ml-3 font-bold underline">
          Thử lại
        </button>
      )}
    </div>
  );
}
function AccessGate({ account }: { account: Account | null }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <ShieldCheck className="mx-auto text-terracotta" size={40} />
      <h1 className="mt-4 text-2xl font-bold">Không có quyền truy cập</h1>
      <p className="mt-2 text-espresso-muted">
        {account
          ? "Tài khoản này không có quyền vào trang quản lý này."
          : "Vui lòng đăng nhập để tiếp tục."}
      </p>
      <Link
        to={account ? "/" : "/login"}
        className="mt-5 inline-block rounded-lg bg-terracotta px-5 py-2 text-white"
      >
        {account ? "Về trang chủ" : "Đăng nhập"}
      </Link>
    </div>
  );
}
function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">Không tìm thấy trang</h1>
      <Link to="/" className="mt-4 inline-block text-terracotta">
        Về trang chủ
      </Link>
    </div>
  );
}

function LandlordDashboard() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [rooms, setRooms] = useState<ManagedRoom[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => {
    try {
      const [p, r] = await Promise.all([api.properties(), api.ownedRooms()]);
      setProperties(p);
      setRooms(r.content);
      setError("");
    } catch (err) {
      setError(message(err));
    }
  }, []);
  useEffect(() => {
    let active = true;
    Promise.all([api.properties(), api.ownedRooms()])
      .then(([propertiesResult, roomsResult]) => {
        if (active) {
          setProperties(propertiesResult);
          setRooms(roomsResult.content);
        }
      })
      .catch((err) => {
        if (active) setError(message(err));
      });
    return () => {
      active = false;
    };
  }, []);
  const run = async (
    action: () => Promise<unknown>,
    success: string,
  ): Promise<boolean> => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
      await refresh();
      setNotice(success);
      return true;
    } catch (err) {
      setError(message(err));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const createProperty = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    void run(
      () =>
        api.createProperty({
          name: String(data.get("name")),
          address: String(data.get("address")),
          area: String(data.get("area")),
        }),
      "Đã tạo khu trọ.",
    ).then((ok) => {
      if (ok) form.reset();
    });
  };
  const createRoom = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    void run(
      () =>
        api.createRoom({
          propertyId: String(data.get("propertyId")),
          title: String(data.get("title")),
          description: String(data.get("description")),
          roomType: String(data.get("roomType")),
          sizeM2: Number(data.get("sizeM2")),
          maxOccupancy: Number(data.get("maxOccupancy")),
          rentVnd: Number(data.get("rentVnd")),
          depositVnd: Number(data.get("depositVnd")),
          electricityVnd: Number(data.get("electricityVnd")),
          waterVnd: Number(data.get("waterVnd")),
          internetVnd: Number(data.get("internetVnd")),
          serviceVnd: Number(data.get("serviceVnd")),
          parkingVnd: Number(data.get("parkingVnd")),
        }),
      "Đã tạo bản nháp phòng.",
    ).then((ok) => {
      if (ok) form.reset();
    });
  };
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-black">Quản lý nhà trọ</h1>
      <p className="mt-2 text-espresso-muted">
        Tạo khu trọ, thêm phòng và gửi tin cho Admin duyệt.
      </p>
      {error && (
        <div className="mt-5">
          <ErrorBox text={error} />
        </div>
      )}
      {notice && (
        <p role="status" className="mt-5 rounded-lg bg-olive-bg p-3 text-olive">
          {notice}
        </p>
      )}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">Tạo khu trọ</h2>
          <form onSubmit={createProperty} className="mt-4 space-y-3">
            <Field name="name" label="Tên khu trọ" required />
            <Field name="address" label="Địa chỉ" required />
            <Field name="area" label="Khu vực" required />
            <button
              disabled={busy}
              className="rounded-lg bg-terracotta px-5 py-2.5 font-bold text-white disabled:opacity-50"
            >
              Lưu khu trọ
            </button>
          </form>
          <p className="mt-5 text-sm text-espresso-muted">
            Đã có {properties.length} khu trọ.
          </p>
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">Tạo phòng</h2>
          {properties.length === 0 ? (
            <p className="mt-4 text-sm text-espresso-muted">
              Tạo khu trọ trước khi thêm phòng.
            </p>
          ) : (
            <form
              onSubmit={createRoom}
              className="mt-4 grid gap-3 sm:grid-cols-2"
            >
              <label className="text-sm font-semibold sm:col-span-2">
                Khu trọ
                <select
                  name="propertyId"
                  required
                  className="mt-1 block w-full rounded-lg border border-orange-200 px-3 py-2"
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} · {p.area}
                    </option>
                  ))}
                </select>
              </label>
              <div className="sm:col-span-2">
                <Field name="title" label="Tên phòng" required />
              </div>
              <label className="text-sm font-semibold sm:col-span-2">
                Mô tả phòng
                <textarea
                  name="description"
                  required
                  minLength={20}
                  maxLength={2000}
                  className="mt-1 block min-h-24 w-full rounded-lg border border-orange-200 p-3"
                />
              </label>
              <Field name="roomType" label="Loại phòng" required />
              <Field
                name="sizeM2"
                label="Diện tích (m²)"
                type="number"
                required
              />
              <Field
                name="maxOccupancy"
                label="Số người tối đa"
                type="number"
                required
              />
              <Field
                name="rentVnd"
                label="Giá thuê/tháng (₫)"
                type="number"
                required
              />
              <Field
                name="depositVnd"
                label="Tiền cọc (₫)"
                type="number"
                required
              />
              <Field
                name="electricityVnd"
                label="Điện (₫/kWh)"
                type="number"
                required
              />
              <Field
                name="waterVnd"
                label="Nước (₫/m³)"
                type="number"
                required
              />
              <Field
                name="internetVnd"
                label="Internet (₫/tháng)"
                type="number"
                required
              />
              <Field
                name="serviceVnd"
                label="Dịch vụ (₫/tháng)"
                type="number"
                required
              />
              <Field
                name="parkingVnd"
                label="Gửi xe (₫/tháng)"
                type="number"
                required
              />
              <button
                disabled={busy}
                className="rounded-lg bg-terracotta px-5 py-2.5 font-bold text-white disabled:opacity-50 sm:col-span-2"
              >
                Lưu bản nháp
              </button>
            </form>
          )}
        </section>
      </div>
      <section className="mt-8">
        <h2 className="mb-4 text-xl font-bold">Phòng của tôi</h2>
        {rooms.length === 0 ? (
          <Empty text="Chưa có phòng nào." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {rooms.map((room) => (
              <div
                key={room.id}
                className="rounded-2xl border border-orange-100 bg-white p-5"
              >
                <h3 className="font-bold">{room.title}</h3>
                <p className="mt-1 text-sm text-espresso-muted">
                  {money(room.rentVnd)} / tháng · {room.sizeM2} m²
                </p>
                <p className="mt-2 text-sm">
                  Tin đăng: <strong>{label(room.listingStatus)}</strong> · Xác
                  minh: <strong>{label(room.verificationStatus)}</strong>
                </p>
                {room.moderationReason && (
                  <p className="mt-2 text-sm text-red-700">
                    Lý do: {room.moderationReason}
                  </p>
                )}
                {(room.listingStatus === "DRAFT" ||
                  room.listingStatus === "REJECTED") && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      void run(
                        () => api.submitRoom(room.id),
                        "Đã gửi phòng để duyệt.",
                      )
                    }
                    className="mt-4 rounded-lg bg-olive px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                  >
                    Gửi duyệt
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function AdminDashboard() {
  const [rooms, setRooms] = useState<ManagedRoom[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const refresh = useCallback(async () => {
    try {
      const result = await api.pendingRooms();
      setRooms(result.content);
      setError("");
    } catch (err) {
      setError(message(err));
    }
  }, []);
  useEffect(() => {
    let active = true;
    api
      .pendingRooms()
      .then((result) => {
        if (active) setRooms(result.content);
      })
      .catch((err) => {
        if (active) setError(message(err));
      });
    return () => {
      active = false;
    };
  }, []);
  const approve = async (room: ManagedRoom) => {
    if (!window.confirm(`Duyệt tin "${room.title}"?`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api.approveRoom(room.id);
      await refresh();
      setNotice("Đã duyệt tin đăng.");
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };
  const reject = async (
    event: FormEvent<HTMLFormElement>,
    room: ManagedRoom,
  ) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api.rejectRoom(room.id, rejectionReason.trim());
      await refresh();
      setRejectingId(null);
      setRejectionReason("");
      setNotice("Đã từ chối tin đăng và gửi lý do cho chủ trọ.");
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-black">Kiểm duyệt tin đăng</h1>
      <p className="mt-2 text-espresso-muted">
        Duyệt tin đăng không đồng nghĩa với xác minh phòng thực địa.
      </p>
      {error && (
        <div className="mt-5">
          <ErrorBox text={error} />
        </div>
      )}
      {notice && (
        <p role="status" className="mt-5 rounded-lg bg-olive-bg p-3 text-olive">
          {notice}
        </p>
      )}
      <div className="mt-8 space-y-4">
        {rooms.length === 0 ? (
          <Empty text="Không có tin chờ duyệt." />
        ) : (
          rooms.map((room) => (
            <div
              key={room.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-5 sm:flex-row sm:items-center"
            >
              <div>
                <h2 className="text-lg font-bold">{room.title}</h2>
                <p className="mt-1 text-sm text-espresso-muted">
                  {money(room.rentVnd)} / tháng · {room.sizeM2} m² ·{" "}
                  {room.roomType}
                </p>
                <p className="mt-1 text-xs text-espresso-muted">
                  Trạng thái xác minh: {label(room.verificationStatus)}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:items-end">
                <div className="flex gap-2">
                  <button
                    disabled={busy}
                    onClick={() => void approve(room)}
                    className="rounded-lg bg-terracotta px-5 py-2 font-bold text-white disabled:opacity-50"
                  >
                    Duyệt tin
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => setRejectingId(room.id)}
                    className="rounded-lg border border-orange-200 px-5 py-2 font-bold text-terracotta disabled:opacity-50"
                  >
                    Từ chối
                  </button>
                </div>
                {rejectingId === room.id && (
                  <form
                    onSubmit={(event) => void reject(event, room)}
                    className="w-full space-y-2 sm:w-72"
                  >
                    <label className="block text-sm font-semibold">
                      Lý do từ chối
                      <textarea
                        required
                        maxLength={500}
                        value={rejectionReason}
                        onChange={(event) =>
                          setRejectionReason(event.target.value)
                        }
                        className="mt-1 w-full rounded-lg border border-orange-200 p-2"
                      />
                    </label>
                    <button
                      disabled={busy || !rejectionReason.trim()}
                      className="rounded-lg bg-espresso-dark px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                    >
                      Xác nhận từ chối
                    </button>
                  </form>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function App() {
  const [account, setAccount] = useState<Account | null>(null);
  useEffect(() => {
    let active = true;
    const load = () =>
      api
        .me()
        .then((value) => {
          if (active) setAccount(value);
        })
        .catch((err) => {
          if (active && err instanceof ApiError && err.status === 401)
            setAccount(null);
        });
    load();
    window.addEventListener("holastay:auth", load);
    return () => {
      active = false;
      window.removeEventListener("holastay:auth", load);
    };
  }, []);
  const logout = async () => {
    await api.logout();
    setAccount(null);
    window.location.assign("/");
  };
  return (
    <BrowserRouter>
      <Layout account={account} onLogout={logout} />
    </BrowserRouter>
  );
}
export default App;
