import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, BadgeCheck, Building2, ShieldCheck } from "lucide-react";

export function Landing() {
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
            className="mt-9 flex max-w-2xl flex-col gap-2 rounded-2xl bg-white p-2 text-dark-espresso sm:flex-row"
          >
            <label className="sr-only" htmlFor="hero-search">
              Tìm phòng trọ
            </label>
            <input
              id="hero-search"
              className="min-h-11 min-w-0 flex-1 rounded-lg px-3 outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
              placeholder="Tên phòng hoặc khu trọ..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-warm-orange px-5 py-3 font-bold text-white hover:bg-warm-orange-hover">
              <Search size={18} /> Tìm phòng
            </button>
          </form>
          <Link
            to="/moving"
            className="mt-5 inline-block font-semibold text-orange-200 underline"
          >
            Xem dịch vụ hỗ trợ chuyển trọ →
          </Link>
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
