import { useEffect, useState, type FormEvent } from "react";
import { api, type ManagedAccount } from "../services/api";
import { label, message } from "../utils/format";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { toast } from "../components/toast";

export function AdminAccounts({ onChange }: { onChange: () => Promise<void> }) {
  const [revision, setRevision] = useState(0);
  const [accounts, setAccounts] = useState<ManagedAccount[]>([]);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [searchDraft, setSearchDraft] = useState("");
  const [statusDraft, setStatusDraft] = useState("ALL");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<ManagedAccount | null>(null);
  useEffect(() => {
    let active = true;
    api
      .accounts(page, search, status)
      .then((result) => {
        if (active) {
          setAccounts(result.content);
          setPages(result.page.totalPages);
          setTotal(result.page.totalElements);
          setLoading(false);
          setError("");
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
  }, [page, search, status, revision]);
  const apply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(0);
    setSearch(searchDraft.trim());
    setStatus(statusDraft);
    setRevision((v) => v + 1);
    setLoading(true);
  };
  const change = async (account: ManagedAccount) => {
    const action = account.status === "ACTIVE" ? "suspend" : "activate";
    setBusy(true);
    setError("");
    try {
      await api.setAccountStatus(account.id, action);
      if (status !== "ALL" && accounts.length === 1 && page > 0)
        setPage(page - 1);
      setLoading(true);
      setRevision((v) => v + 1);
      void onChange();
      setSelected(null);
      toast.success(
        action === "suspend" ? "Đã khóa tài khoản." : "Đã kích hoạt tài khoản.",
      );
    } catch (err) {
      toast.error(message(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section
      id="account-management"
      className="mt-12 scroll-mt-24 rounded-2xl border border-orange-100 bg-white p-5"
    >
      <h2 className="text-2xl font-bold">Tài khoản chủ trọ</h2>
      <p className="mt-2 text-sm text-espresso-muted">
        Khóa tài khoản sẽ thu hồi phiên và ẩn tin của chủ trọ khỏi public.
      </p>
      <form
        onSubmit={apply}
        className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end"
      >
        <label className="text-sm font-semibold">
          Tìm tên hoặc email
          <input
            value={searchDraft}
            maxLength={120}
            onChange={(event) => setSearchDraft(event.target.value)}
            className="mt-1 block w-full rounded-lg border border-orange-200 px-3 py-2"
          />
        </label>
        <label className="text-sm font-semibold">
          Trạng thái
          <select
            value={statusDraft}
            onChange={(event) => setStatusDraft(event.target.value)}
            className="mt-1 block w-full rounded-lg border border-orange-200 bg-white px-3 py-2"
          >
            <option value="ALL">Tất cả</option>
            <option value="PENDING">Chưa xác thực</option>
            <option value="ACTIVE">Đang hoạt động</option>
            <option value="SUSPENDED">Đã khóa</option>
          </select>
        </label>
        <button
          type="submit"
          className="rounded-lg bg-terracotta px-4 py-2 font-bold text-white"
        >
          Áp dụng
        </button>
      </form>
      <p role="status" className="mt-3 text-sm text-espresso-muted">
        {loading ? "Đang tải tài khoản..." : `${total} tài khoản phù hợp`}
      </p>
      {error && (
        <p role="alert" className="mt-3 text-red-700">
          {error}
        </p>
      )}
      <div className="mt-4 space-y-3">
        {accounts.map((account) => (
          <div
            key={account.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
          >
            <div>
              <strong>{account.displayName}</strong>
              <p className="break-all text-sm">{account.email}</p>
              <small>{label(account.status)}</small>
            </div>
            <button
              disabled={busy || account.status === "PENDING"}
              onClick={() => setSelected(account)}
              className="rounded-lg border border-orange-300 px-3 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {account.status === "PENDING"
                ? "Chờ xác thực email"
                : account.status === "ACTIVE"
                  ? "Khóa"
                  : "Kích hoạt"}
            </button>
          </div>
        ))}
        {!loading && !error && accounts.length === 0 && (
          <p className="rounded-lg border border-dashed border-orange-200 p-5 text-sm text-espresso-muted">
            Không tìm thấy tài khoản phù hợp.
          </p>
        )}
      </div>
      {selected && (
        <ConfirmDialog
          title={
            selected.status === "ACTIVE"
              ? "Khóa tài khoản?"
              : "Kích hoạt tài khoản?"
          }
          description={
            selected.status === "ACTIVE"
              ? `Tài khoản ${selected.email} sẽ mất phiên đăng nhập; các phòng đã duyệt sẽ tạm ẩn khỏi website.`
              : `Tài khoản ${selected.email} sẽ được sử dụng lại; các phòng đã duyệt có thể xuất hiện công khai.`
          }
          confirmLabel={
            selected.status === "ACTIVE" ? "Khóa tài khoản" : "Kích hoạt"
          }
          busy={busy}
          onCancel={() => setSelected(null)}
          onConfirm={() => void change(selected)}
        />
      )}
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
