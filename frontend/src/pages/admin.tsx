import { label, message, money } from "../utils/format";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, type ManagedRoom } from "../services/api";
import { Empty, ErrorBox } from "../components/common";

export function AdminDashboard() {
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
