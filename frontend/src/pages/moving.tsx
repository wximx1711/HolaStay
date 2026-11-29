import { useEffect, useState, type FormEvent } from "react";
import { Truck } from "lucide-react";
import {
  api,
  type MovingOrderReceipt,
  type MovingPackage,
} from "../services/api";
import { Empty, ErrorBox } from "../components/common";
import { toast } from "../components/toast";
import { label, message, money } from "../utils/format";

export function MovingPage() {
  const [packages, setPackages] = useState<MovingPackage[]>([]);
  const [selectedPackage, setSelectedPackage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [orderError, setOrderError] = useState("");
  const [receipt, setReceipt] = useState<MovingOrderReceipt | null>(null);
  const [lookupError, setLookupError] = useState("");
  const [lookupReceipt, setLookupReceipt] = useState<MovingOrderReceipt | null>(
    null,
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .movingPackages()
      .then((result) => {
        if (active) {
          setPackages(result);
          setSelectedPackage(result[0]?.id || "");
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(message(err));
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const createOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    setOrderError("");
    setReceipt(null);
    try {
      const created = await api.createMovingOrder({
        packageId: selectedPackage,
        guestName: String(values.get("guestName")),
        guestEmail: String(values.get("guestEmail")),
        pickupAddress: String(values.get("pickupAddress")),
        dropoffAddress: String(values.get("dropoffAddress")),
        desiredAt: new Date(String(values.get("desiredAt"))).toISOString(),
      });
      setReceipt(created);
      toast.success("Đã gửi yêu cầu chuyển trọ. Lưu mã đơn để tra cứu.");
      form.reset();
    } catch (err) {
      setOrderError(message(err));
      toast.error(message(err));
    } finally {
      setBusy(false);
    }
  };

  const lookup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setLookupError("");
    setLookupReceipt(null);
    try {
      setLookupReceipt(
        await api.movingOrderStatus(
          String(values.get("orderId")),
          String(values.get("email")),
        ),
      );
      toast.info("Đã tải trạng thái đơn chuyển trọ.");
    } catch (err) {
      setLookupError(message(err));
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex items-center gap-3">
        <span className="rounded-xl bg-orange-100 p-3 text-terracotta">
          <Truck size={26} />
        </span>
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-terracotta">
            HolaMove
          </p>
          <h1 className="text-3xl font-black">Hỗ trợ chuyển trọ</h1>
        </div>
      </div>
      <p className="mt-4 max-w-2xl leading-7 text-espresso-muted">
        Chọn gói, gửi thông tin chuyến đi và chờ Admin xác nhận. Giá hiển thị là
        giá gói tại thời điểm đặt; điều kiện thực tế sẽ được xác nhận trước khi
        phục vụ. Không thanh toán trực tuyến.
      </p>
      {loading && <p className="mt-8">Đang tải gói dịch vụ...</p>}
      {error && (
        <div className="mt-8">
          <ErrorBox text={error} />
        </div>
      )}
      {!loading && !error && packages.length === 0 && (
        <div className="mt-8">
          <Empty text="Chưa có gói chuyển trọ đang mở. Vui lòng quay lại sau." />
        </div>
      )}
      {packages.length > 0 && (
        <div className="mt-8 grid gap-7 lg:grid-cols-2">
          <section className="space-y-3">
            <h2 className="text-xl font-bold">Gói hiện có</h2>
            {packages.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedPackage(item.id)}
                className={`block w-full rounded-2xl border bg-white p-5 text-left shadow-sm ${selectedPackage === item.id ? "border-terracotta" : "border-orange-100"}`}
              >
                <span className="text-lg font-bold">{item.name}</span>
                <p className="mt-2 text-sm leading-6 text-espresso-muted">
                  {item.description}
                </p>
                <strong className="mt-3 block text-xl text-terracotta">
                  {money(item.basePriceVnd)}
                </strong>
              </button>
            ))}
          </section>
          <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold">Gửi yêu cầu chuyển trọ</h2>
            <form
              onSubmit={(event) => void createOrder(event)}
              className="mt-4 space-y-3"
            >
              <label className="block text-sm font-semibold">
                Họ tên
                <input
                  name="guestName"
                  required
                  maxLength={120}
                  className="mt-1 block w-full rounded-lg border p-2"
                />
              </label>
              <label className="block text-sm font-semibold">
                Email liên hệ
                <input
                  name="guestEmail"
                  type="email"
                  required
                  maxLength={320}
                  className="mt-1 block w-full rounded-lg border p-2"
                />
              </label>
              <label className="block text-sm font-semibold">
                Địa chỉ đi
                <input
                  name="pickupAddress"
                  required
                  maxLength={300}
                  className="mt-1 block w-full rounded-lg border p-2"
                />
              </label>
              <label className="block text-sm font-semibold">
                Địa chỉ đến
                <input
                  name="dropoffAddress"
                  required
                  maxLength={300}
                  className="mt-1 block w-full rounded-lg border p-2"
                />
              </label>
              <label className="block text-sm font-semibold">
                Thời gian mong muốn
                <input
                  name="desiredAt"
                  type="datetime-local"
                  required
                  className="mt-1 block w-full rounded-lg border p-2"
                />
              </label>
              <button
                disabled={busy || !selectedPackage}
                className="w-full rounded-lg bg-terracotta px-4 py-2.5 font-bold text-white disabled:opacity-50"
              >
                Gửi yêu cầu
              </button>
              {orderError && (
                <p role="alert" className="text-sm text-red-700">
                  {orderError}
                </p>
              )}
              {receipt && (
                <p
                  role="status"
                  className="break-all rounded-lg bg-olive-bg p-3 text-sm text-olive"
                >
                  Đã nhận yêu cầu {receipt.id}. Giá gói ghi nhận:{" "}
                  {money(receipt.priceVnd)}. Trạng thái: {label(receipt.status)}
                  .
                </p>
              )}
            </form>
          </section>
        </div>
      )}
      <section className="mt-10 rounded-2xl border border-orange-100 bg-white p-6">
        <h2 className="text-xl font-bold">Tra cứu trạng thái đơn</h2>
        <p className="mt-1 text-sm text-espresso-muted">
          Dùng mã đơn và email đã đặt. Địa chỉ và ghi chú nội bộ không hiển thị
          ở đây.
        </p>
        <form
          onSubmit={(event) => void lookup(event)}
          className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        >
          <label className="text-sm font-semibold">
            Mã đơn
            <input
              name="orderId"
              required
              className="mt-1 block w-full rounded-lg border p-2"
            />
          </label>
          <label className="text-sm font-semibold">
            Email
            <input
              name="email"
              type="email"
              required
              className="mt-1 block w-full rounded-lg border p-2"
            />
          </label>
          <button className="rounded-lg bg-olive px-4 py-2.5 font-bold text-white">
            Tra cứu
          </button>
        </form>
        {lookupError && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {lookupError}
          </p>
        )}
        {lookupReceipt && (
          <p className="mt-3 text-sm">
            {lookupReceipt.packageName} · {money(lookupReceipt.priceVnd)} ·{" "}
            <strong>{label(lookupReceipt.status)}</strong>
          </p>
        )}
      </section>
    </div>
  );
}
