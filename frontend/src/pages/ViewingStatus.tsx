import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { request, ApiError } from "../services/api";
import { label, message } from "../utils/format";
type Status = { roomId: string; desiredAt: string; status: string };
export function ViewingStatus() {
  const { state } = useLocation();
  const [result, setResult] = useState<Status>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    setError("");
    setResult(undefined);
    setBusy(true);
    try {
      setResult(
        await request<Status>("/api/v1/rooms/viewing-status", {
          method: "POST",
          body: JSON.stringify({
            id: String(data.get("id")).trim(),
            email: String(data.get("email")).trim(),
          }),
        }),
      );
    } catch (err) {
      setError(
        err instanceof ApiError && [400, 404].includes(err.status)
          ? "Không tìm thấy lịch. Kiểm tra mã và email đã dùng khi đặt."
          : message(err),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="mx-auto max-w-lg px-4 py-12">
      <h1 className="text-3xl font-bold">Tra cứu lịch xem phòng</h1>
      <form
        onSubmit={submit}
        onChange={() => {
          setResult(undefined);
          setError("");
        }}
        className="mt-6 grid gap-4 rounded-2xl border border-orange-100 bg-white p-6"
      >
        <label>
          Mã đặt lịch
          <input
            className="block w-full rounded-lg border p-3"
            required
            name="id"
            defaultValue={state?.id}
          />
        </label>
        <label>
          Email khi đặt lịch
          <input
            className="block w-full rounded-lg border p-3"
            type="email"
            required
            name="email"
            maxLength={320}
          />
        </label>
        <button
          disabled={busy}
          className="rounded-xl bg-terracotta p-3 font-semibold text-white"
        >
          {busy ? "Đang kiểm tra…" : "Tra cứu"}
        </button>
        {error && (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        )}
        {result && (
          <div role="status">
            <b>{label(result.status)}</b>
            <p>{new Date(result.desiredAt).toLocaleString("vi-VN")}</p>
            {result.status === "VISITED" && (
              <Link
                className="text-terracotta underline"
                to={"/rooms/" + result.roomId + "#reviews"}
              >
                Viết đánh giá
              </Link>
            )}
          </div>
        )}
      </form>
    </section>
  );
}
