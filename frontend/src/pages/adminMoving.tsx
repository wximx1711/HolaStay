import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  api,
  type AdminMovingOrder,
  type MovingPackage,
} from "../services/api";
import { Empty, ErrorBox } from "../components/common";
import { label, message, money } from "../utils/format";

type PackageForm = {
  id: string | null;
  name: string;
  description: string;
  basePriceVnd: string;
  active: boolean;
};
const blank: PackageForm = {
  id: null,
  name: "",
  description: "",
  basePriceVnd: "",
  active: false,
};

export function AdminMoving({ onChange }: { onChange: () => Promise<void> }) {
  const [packages, setPackages] = useState<MovingPackage[]>([]);
  const [orders, setOrders] = useState<AdminMovingOrder[]>([]);
  const [form, setForm] = useState<PackageForm>(blank);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => {
    const [packageList, orderList] = await Promise.all([
      api.adminMovingPackages(),
      api.adminMovingOrders(),
    ]);
    setPackages(packageList);
    setOrders(orderList);
  }, []);
  useEffect(() => {
    let active = true;
    Promise.all([api.adminMovingPackages(), api.adminMovingOrders()])
      .then(([packageList, orderList]) => {
        if (active) {
          setPackages(packageList);
          setOrders(orderList);
        }
      })
      .catch((err) => {
        if (active) setError(message(err));
      });
    return () => {
      active = false;
    };
  }, []);

  const savePackage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api.saveMovingPackage(form.id, {
        name: form.name.trim(),
        description: form.description.trim(),
        basePriceVnd: Number(form.basePriceVnd),
        active: form.active,
      });
      await refresh();
      setForm(blank);
      setNotice("Đã lưu gói dịch vụ.");
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };

  const changeOrder = async (
    event: FormEvent<HTMLFormElement>,
    order: AdminMovingOrder,
  ) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api.transitionMovingOrder(
        order.id,
        String(values.get("status")),
        String(values.get("notes") || ""),
      );
      void onChange();
      await refresh();
      setNotice("Đã cập nhật trạng thái đơn chuyển trọ.");
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };

  const nextStatuses: Record<string, string[]> = {
    REQUESTED: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
    IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  };

  return (
    <section id="moving-management" className="mt-12 scroll-mt-24">
      <h2 className="text-2xl font-bold">Dịch vụ chuyển trọ</h2>
      <p className="mt-2 text-sm text-espresso-muted">
        Giá gói được lưu trong database; đơn đã đặt giữ nguyên giá tại thời điểm
        gửi yêu cầu. Không xử lý thanh toán trong website.
      </p>
      {error && (
        <div className="mt-4">
          <ErrorBox text={error} />
        </div>
      )}
      {notice && (
        <p
          role="status"
          className="mt-4 rounded-lg bg-olive-bg p-3 text-sm text-olive"
        >
          {notice}
        </p>
      )}
      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-orange-100 bg-white p-5">
          <h3 className="text-lg font-bold">Bảng giá và gói dịch vụ</h3>
          <div className="mt-3 space-y-2">
            {packages.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setForm({
                    id: item.id,
                    name: item.name,
                    description: item.description,
                    basePriceVnd: String(item.basePriceVnd),
                    active: item.active,
                  })
                }
                className="block w-full rounded-lg border border-orange-100 p-3 text-left text-sm hover:border-terracotta"
              >
                <strong>{item.name}</strong> · {money(item.basePriceVnd)} ·{" "}
                {item.active ? "Đang mở" : "Đã ẩn"}
              </button>
            ))}
          </div>
          <form
            onSubmit={(event) => void savePackage(event)}
            className="mt-5 space-y-3 border-t border-orange-100 pt-5"
          >
            <h4 className="font-bold">{form.id ? "Sửa gói" : "Tạo gói"}</h4>
            <label className="block text-sm font-semibold">
              Tên gói
              <input
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                required
                maxLength={120}
                className="mt-1 block w-full rounded-lg border p-2"
              />
            </label>
            <label className="block text-sm font-semibold">
              Mô tả và phạm vi phục vụ
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                required
                maxLength={600}
                className="mt-1 block min-h-20 w-full rounded-lg border p-2"
              />
            </label>
            <label className="block text-sm font-semibold">
              Giá gói (VND)
              <input
                type="number"
                min="0"
                value={form.basePriceVnd}
                onChange={(event) =>
                  setForm({ ...form, basePriceVnd: event.target.value })
                }
                required
                className="mt-1 block w-full rounded-lg border p-2"
              />
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(event) =>
                  setForm({ ...form, active: event.target.checked })
                }
              />{" "}
              Cho phép khách đặt
            </label>
            <div className="flex gap-2">
              <button
                disabled={busy}
                className="rounded-lg bg-terracotta px-4 py-2 font-bold text-white disabled:opacity-50"
              >
                Lưu gói
              </button>
              {form.id && (
                <button
                  type="button"
                  onClick={() => setForm(blank)}
                  className="rounded-lg border px-4 py-2"
                >
                  Tạo gói mới
                </button>
              )}
            </div>
          </form>
        </div>
        <div>
          <h3 className="text-lg font-bold">Đơn chuyển trọ</h3>
          {orders.length === 0 ? (
            <div className="mt-3">
              <Empty text="Chưa có đơn chuyển trọ." />
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-orange-100 bg-white p-5 text-sm"
                >
                  <h4 className="font-bold">
                    {order.packageName} · {money(order.priceVnd)}
                  </h4>
                  <p className="mt-1">
                    {order.guestName} · {order.guestEmail}
                  </p>
                  <p className="mt-1 text-espresso-muted">
                    {order.pickupAddress} → {order.dropoffAddress}
                  </p>
                  <p className="mt-1 text-espresso-muted">
                    Mong muốn:{" "}
                    {new Date(order.desiredAt).toLocaleString("vi-VN")} ·{" "}
                    {label(order.status)}
                  </p>
                  {nextStatuses[order.status] && (
                    <form
                      onSubmit={(event) => void changeOrder(event, order)}
                      className="mt-3 space-y-2 border-t border-orange-100 pt-3"
                    >
                      <select
                        name="status"
                        className="w-full rounded-lg border p-2"
                      >
                        {nextStatuses[order.status].map((status) => (
                          <option key={status} value={status}>
                            {label(status)}
                          </option>
                        ))}
                      </select>
                      <input
                        name="notes"
                        maxLength={1000}
                        placeholder="Ghi chú nội bộ (tùy chọn)"
                        className="w-full rounded-lg border p-2"
                      />
                      <button
                        disabled={busy}
                        className="rounded-lg bg-olive px-4 py-2 font-bold text-white disabled:opacity-50"
                      >
                        Cập nhật đơn
                      </button>
                    </form>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
