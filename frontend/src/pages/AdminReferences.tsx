import { useEffect, useState, type FormEvent } from "react";
import { request } from "../services/api";
import { toast } from "../components/toast";
import { message } from "../utils/format";
import type { RefListing as RecordData } from "../services/catalog";
export function AdminReferences() {
  const [rows, setRows] = useState<RecordData[]>([]);
  const [item, setItem] = useState<RecordData>();
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  async function refresh() {
    try {
      setRows(await request<RecordData[]>("/api/v1/rooms/references"));
    } catch (e) {
      toast.error(message(e));
    }
  }
  useEffect(() => {
    let active = true;
    request<RecordData[]>("/api/v1/rooms/references")
      .then((data) => {
        if (active) {
          setRows(data);
          const id = new URLSearchParams(window.location.search).get("room");
          if (id) setItem(data.find((r) => String(r.id) === id));
        }
      })
      .catch((err) => toast.error(message(err)));
    return () => {
      active = false;
    };
  }, []);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const d = new FormData(e.currentTarget);
    const val = (k: string) => (d.get(k) ? Number(d.get(k)) : null);
    if (
      val("price") !== null &&
      val("maxPrice") !== null &&
      Number(val("price")) > Number(val("maxPrice"))
    )
      return toast.error("Giá tối đa thấp hơn giá tối thiểu.");
    setBusy(true);
    try {
      await request("/api/v1/admin/references", {
        method: "POST",
        body: JSON.stringify({
          ...Object.fromEntries(d),
          id: item?.id,
          lat: val("lat"),
          lng: val("lng"),
          price: val("price"),
          maxPrice: val("maxPrice"),
          capacity: val("capacity"),
          bedrooms: val("bedrooms"),
          bathrooms: val("bathrooms"),
          sizeM2: val("sizeM2"),
          depositVnd: val("depositVnd"),
          available:
            d.get("available") === "" ? null : d.get("available") === "true",
        }),
      });
      toast.success("Đã lưu vị trí trên bản đồ.");
      notifyMap();
      if (e.target instanceof HTMLFormElement) e.target.reset();
      setItem(undefined);
      setQ("");
      await refresh();
    } catch (err) {
      toast.error(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section id="references" className="rounded-2xl bg-white p-5">
      <h2 className="text-xl font-bold">Quản lý trọ trên bản đồ</h2>
      <p className="my-3 text-sm">
        Tin tham khảo hiển thị công khai ngay khi lưu. Không nhập thông tin liên
        hệ riêng tư. Khi chỉnh sửa, nhãn xác minh sẽ được gỡ.
      </p>
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <input
            className="w-full rounded-lg border p-3"
            placeholder="Tìm tên trọ"
            aria-label="Tìm tên trọ"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="max-h-80 overflow-auto">
            {rows
              .filter((r) => r.name.toLowerCase().includes(q.toLowerCase()))
              .map((r) => (
                <button
                  disabled={busy}
                  key={r.id}
                  onClick={() => setItem(r)}
                  className="block w-full border-b p-3 text-left hover:bg-orange-50"
                >
                  {r.name} · {r.photos.length} ảnh
                </button>
              ))}
          </div>
        </div>
        <div>
          {item && (
            <label className="block mb-4">
              Thêm ảnh cho {item.name} (tối đa 5 MB)
              <input
                type="file"
                className="block w-full"
                accept="image/jpeg,image/png,image/webp"
                disabled={busy}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  e.target.value = "";
                  if (file.size > 5242880)
                    return toast.error("Ảnh vượt quá 5 MB.");
                  const body = new FormData();
                  body.append("file", file);
                  setBusy(true);
                  try {
                    await request(
                      "/api/v1/admin/references/" + item.id + "/photos",
                      { method: "POST", body },
                    );
                    notifyMap();
                    toast.success("Đã thêm ảnh.");
                    await refresh();
                  } catch (err) {
                    toast.error(message(err));
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </label>
          )}
          <form key={item?.id ?? "new"} onSubmit={save} className="grid gap-3">
            <div className="flex justify-between">
              <b>{item ? "Sửa tin" : "Thêm trọ"}</b>
              {item && (
                <a className="underline" href={"/rooms/ref-" + item.id}>
                  Xem tin
                </a>
              )}
              {item && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setItem(undefined)}
                >
                  + Thêm mới
                </button>
              )}
            </div>
            {(
              [
                ["name", "Tên trọ"],
                ["category", "Loại trọ"],
                ["amenities", "Tiện ích"],
              ] as const
            ).map(([k, title]) => (
              <label key={k}>
                {title}
                <input
                  name={k}
                  required={k === "name"}
                  maxLength={k === "name" ? 180 : k === "category" ? 100 : 3000}
                  defaultValue={item?.[k] ?? ""}
                  list={k === "category" ? "categories" : undefined}
                  className="block w-full rounded-lg border p-2"
                />
              </label>
            ))}
            <label>
              Mô tả
              <textarea
                name="description"
                maxLength={2000}
                defaultValue={item?.description ?? ""}
                className="block w-full rounded-lg border p-2"
              />
            </label>
            <label>
              Tình trạng
              <select
                name="available"
                defaultValue={
                  item?.available == null ? "" : String(item.available)
                }
                className="block w-full border p-2"
              >
                <option value="">Chưa rõ</option>
                <option value="true">Còn phòng</option>
                <option value="false">Đã thuê</option>
              </select>
            </label>
            <label>
              Diện tích (m²)
              <input
                type="number"
                name="sizeM2"
                min="0.01"
                max="99999"
                step="0.01"
                defaultValue={item?.sizeM2 ?? ""}
                className="block w-full border p-2"
              />
            </label>
            <datalist id="categories">
              {[...new Set(rows.map((r) => r.category))].map(
                (x) => x && <option key={x}>{x}</option>,
              )}
            </datalist>
            {(
              [
                ["lat", "Vĩ độ", 20.975, 21.06],
                ["lng", "Kinh độ", 105.47, 105.565],
                ["capacity", "Sức chứa (người)", 1, 100],
                ["bedrooms", "Phòng ngủ", 0, 100],
                ["bathrooms", "Phòng tắm", 0, 100],
                ["depositVnd", "Tiền cọc (đ)", 0, 1e9],
                ["price", "Giá từ (đ)", 0, 1e9],
                ["maxPrice", "Giá đến (đ)", 0, 1e9],
              ] as const
            ).map(([k, title, min, max]) => (
              <label key={k}>
                {title}
                <input
                  type="number"
                  min={min}
                  max={max}
                  required={k === "lat" || k === "lng"}
                  step={k === "lat" || k === "lng" ? "any" : 1}
                  name={k}
                  defaultValue={item?.[k] ?? ""}
                  className="block w-full rounded-lg border p-2"
                />
              </label>
            ))}
            <button
              disabled={busy}
              className="rounded-xl bg-terracotta p-3 text-white"
            >
              {busy ? "Đang lưu…" : "Lưu lên bản đồ"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
function notifyMap() {
  const channel = new BroadcastChannel("holastay-map");
  channel.postMessage("refresh");
  channel.close();
}
