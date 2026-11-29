import { useEffect, useState } from "react";
import { api, type ManagedAccount } from "../services/api";
import { message } from "../utils/format";

export function AdminAccounts() {
  const [accounts, setAccounts] = useState<ManagedAccount[]>([]);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    api
      .accounts(page)
      .then((result) => {
        if (active) {
          setAccounts(result.content);
          setPages(result.page.totalPages);
        }
      })
      .catch((err) => {
        if (active) setError(message(err));
      });
    return () => {
      active = false;
    };
  }, [page]);
  const change = async (account: ManagedAccount) => {
    const action = account.status === "ACTIVE" ? "suspend" : "activate";
    if (
      !window.confirm(
        `${action === "suspend" ? "Khóa" : "Kích hoạt"} tài khoản ${account.email}?`,
      )
    )
      return;
    setBusy(true);
    setError("");
    try {
      const updated = await api.setAccountStatus(account.id, action);
      setAccounts((items) =>
        items.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="mt-12 rounded-2xl border border-orange-100 bg-white p-5">
      <h2 className="text-2xl font-bold">Tài khoản chủ trọ</h2>
      <p className="mt-2 text-sm text-espresso-muted">
        Khóa tài khoản sẽ thu hồi phiên và ẩn tin của chủ trọ khỏi public.
      </p>
      {error && (
        <p role="alert" className="mt-3 text-red-700">
          {error}
        </p>
      )}
      <div className="mt-4 space-y-3">
        {accounts
          .filter((account) => account.role === "LANDLORD")
          .map((account) => (
            <div
              key={account.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
            >
              <div>
                <strong>{account.displayName}</strong>
                <p className="break-all text-sm">{account.email}</p>
                <small>{account.status}</small>
              </div>
              <button
                disabled={busy}
                onClick={() => void change(account)}
                className="rounded-lg border border-orange-300 px-3 py-2 text-sm font-semibold disabled:opacity-50"
              >
                {account.status === "ACTIVE" ? "Khóa" : "Kích hoạt"}
              </button>
            </div>
          ))}
      </div>
      <div className="mt-4 flex gap-3">
        <button
          disabled={page === 0}
          onClick={() => setPage(page - 1)}
          className="rounded border px-3 py-1 disabled:opacity-50"
        >
          Trước
        </button>
        <span>
          Trang {page + 1}/{Math.max(pages, 1)}
        </span>
        <button
          disabled={page + 1 >= pages}
          onClick={() => setPage(page + 1)}
          className="rounded border px-3 py-1 disabled:opacity-50"
        >
          Sau
        </button>
      </div>
    </section>
  );
}
