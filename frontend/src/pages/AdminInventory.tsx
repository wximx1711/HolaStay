import { readRoomInput } from "../utils/readRoomInput";
import { useEffect, useState, type FormEvent } from "react";
import { request, type ManagedRoom, type Page } from "../services/api";
import { label, message, money } from "../utils/format";
import { RoomEditor } from "../components/RoomEditor";
import { toast } from "../components/toast";
export function AdminInventory() {
  const [rows, setRows] = useState<ManagedRoom[]>();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(() =>
    new URLSearchParams(location.search).get("room"),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    async function load() {
      const rooms: ManagedRoom[] = [];
      for (let page = 0; active; page++) {
        const result = await request<Page<ManagedRoom>>(
          "/api/v1/admin/rooms/inventory?page=" + page,
        );
        rooms.push(...result.content);
        if (page + 1 >= result.page.totalPages) break;
      }
      if (active) setRows(rooms);
    }
    load().catch((e) => {
      if (active) setError(message(e));
    });
    return () => {
      active = false;
    };
  }, []);
  const item = rows?.find((r) => r.id === selected);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!item || busy) return;
    setBusy(true);
    try {
      const updated = await request<ManagedRoom>(
        "/api/v1/admin/rooms/" + item.id,
        { method: "PUT", body: JSON.stringify(readRoomInput(e.currentTarget)) },
      );
      setRows((prev) => prev?.map((r) => (r.id === updated.id ? updated : r)));
      toast.success("Đã cập nhật tin.");
      const channel = new BroadcastChannel("holastay-map");
      channel.postMessage("refresh");
      channel.close();
    } catch (e) {
      toast.error(message(e));
    } finally {
      setBusy(false);
    }
  }
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p role="status">Đang tải danh sách…</p>;
  const matches = rows.filter((r) =>
    r.title
      .toLocaleLowerCase("vi")
      .includes(query.trim().toLocaleLowerCase("vi")),
  );
  return (
    <section id="inventory" className="grid gap-5 lg:grid-cols-3">
      <div>
        <input
          type="search"
          aria-label="Tìm tên phòng"
          placeholder="Tìm tên phòng"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full border bg-white p-3"
        />
        <div className="mt-3 max-h-64 overflow-y-auto lg:max-h-[65vh]">
          {!matches.length && <p>Không tìm thấy phòng.</p>}
          {matches.map((r) => (
            <button
              className="block w-full rounded-xl p-3 text-left aria-pressed:bg-orange-100"
              key={r.id}
              aria-pressed={selected === r.id}
              disabled={busy}
              onClick={() => setSelected(r.id)}
            >
              <b>{r.title}</b>
              <span className="block text-sm">
                {label(r.listingStatus)} · {money(r.rentVnd)}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-2xl bg-white p-5 lg:col-span-2">
        {!item ? (
          <p>Chọn phòng để xem và chỉnh sửa.</p>
        ) : (
          <>
            <h2 className="text-xl font-bold">{item.title}</h2>
            {item.visible && (
              <a href={"/rooms/" + item.id} className="underline">
                Xem tin công khai
              </a>
            )}
            {item.verificationStatus === "PENDING" ? (
              <p>Hãy xử lý yêu cầu xác minh trước khi chỉnh sửa.</p>
            ) : (
              <RoomEditor key={item.id} room={item} busy={busy} onSave={save} />
            )}
          </>
        )}
      </div>
    </section>
  );
}
