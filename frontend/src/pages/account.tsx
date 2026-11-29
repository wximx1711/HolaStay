import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { message } from "../utils/format";

export function AccountPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [profileNotice, setProfileNotice] = useState("");
  useEffect(() => {
    api
      .me()
      .then((account) => setDisplayName(account.displayName))
      .catch((err) => setError(message(err)));
  }, []);
  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setProfileNotice("");
    try {
      await api.updateProfile(displayName.trim());
      setProfileNotice("Đã cập nhật tên hiển thị.");
      window.dispatchEvent(new Event("holastay:auth"));
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const next = String(values.get("next"));
    if (next !== String(values.get("confirm"))) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api.changePassword(String(values.get("current")), next);
      window.dispatchEvent(new Event("holastay:auth"));
      navigate("/login?passwordChanged=1", { replace: true });
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <h1 className="text-3xl font-black">Tài khoản của tôi</h1>
      <form
        onSubmit={(event) => void saveProfile(event)}
        className="mt-6 space-y-3 rounded-2xl border border-orange-100 bg-white p-6"
      >
        <h2 className="text-lg font-bold">Hồ sơ</h2>
        <label className="block text-sm font-semibold">
          Tên hiển thị
          <input
            required
            maxLength={120}
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            className="mt-1 block w-full rounded-lg border p-2"
          />
        </label>
        <button
          disabled={busy || !displayName.trim()}
          className="rounded-lg bg-terracotta px-4 py-2 font-bold text-white disabled:opacity-50"
        >
          Lưu hồ sơ
        </button>
        {profileNotice && (
          <p role="status" className="text-sm text-olive">
            {profileNotice}
          </p>
        )}
      </form>
      <p className="mt-2 text-espresso-muted">
        Đổi mật khẩu sẽ đăng xuất mọi phiên hiện tại. Mật khẩu mới cần ít nhất
        12 ký tự.
      </p>
      <form
        onSubmit={(event) => void submit(event)}
        className="mt-6 space-y-4 rounded-2xl border border-orange-100 bg-white p-6"
      >
        <label className="block text-sm font-semibold">
          Mật khẩu hiện tại
          <input
            name="current"
            type="password"
            required
            autoComplete="current-password"
            className="mt-1 block w-full rounded-lg border p-2"
          />
        </label>
        <label className="block text-sm font-semibold">
          Mật khẩu mới
          <input
            name="next"
            type="password"
            required
            minLength={12}
            maxLength={128}
            autoComplete="new-password"
            className="mt-1 block w-full rounded-lg border p-2"
          />
        </label>
        <label className="block text-sm font-semibold">
          Xác nhận mật khẩu mới
          <input
            name="confirm"
            type="password"
            required
            minLength={12}
            maxLength={128}
            autoComplete="new-password"
            className="mt-1 block w-full rounded-lg border p-2"
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          disabled={busy}
          className="rounded-lg bg-terracotta px-4 py-2 font-bold text-white disabled:opacity-50"
        >
          {busy ? "Đang lưu..." : "Đổi mật khẩu"}
        </button>
      </form>
    </div>
  );
}
