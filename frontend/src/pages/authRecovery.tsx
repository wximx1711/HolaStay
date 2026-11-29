import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { message } from "../utils/format";

function masked(email: string) {
  const [name, domain] = email.split("@");
  return name && domain ? `${name[0]}***@${domain}` : "email của bạn";
}

export function VerifyEmailPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialEmail =
    (location.state as { email?: string } | null)?.email || "";
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(initialEmail ? 60 : 0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(
    initialEmail
      ? `Nếu tài khoản hợp lệ, mã đã được gửi tới ${masked(initialEmail)}.`
      : "",
  );
  const [error, setError] = useState("");
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);
  const verify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.verifyEmail(email.trim(), code);
      navigate("/login?verified=1", { replace: true });
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };
  const resend = async () => {
    setBusy(true);
    setError("");
    try {
      await api.resendVerification(email.trim());
      setCooldown(60);
      setNotice(
        `Nếu tài khoản hợp lệ, mã mới đã được gửi tới ${masked(email)}.`,
      );
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl font-black">Xác thực email</h1>
      <p className="mt-2 text-espresso-muted">
        Nhập mã 6 chữ số từ email. Mã có hiệu lực 10 phút.
      </p>
      {notice && (
        <p
          role="status"
          className="mt-4 rounded-lg bg-olive-bg p-3 text-sm text-olive"
        >
          {notice}
        </p>
      )}
      <form
        onSubmit={(event) => void verify(event)}
        className="mt-5 space-y-4 rounded-2xl border border-orange-100 bg-white p-6"
      >
        <label className="block text-sm font-semibold">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            className="mt-1 block w-full rounded-lg border p-2"
          />
        </label>
        <label className="block text-sm font-semibold">
          Mã xác thực
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
            className="mt-1 block w-full rounded-lg border p-2 tracking-widest"
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          disabled={busy}
          className="w-full rounded-lg bg-terracotta px-4 py-2.5 font-bold text-white disabled:opacity-50"
        >
          {busy ? "Đang kiểm tra..." : "Xác thực"}
        </button>
        <button
          type="button"
          disabled={busy || cooldown > 0 || !email}
          onClick={() => void resend()}
          className="w-full rounded-lg border px-4 py-2.5 font-semibold disabled:opacity-50"
        >
          {cooldown > 0 ? `Gửi lại sau ${cooldown}s` : "Gửi lại mã"}
        </button>
      </form>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.requestPasswordReset(email.trim());
      setNotice(
        `Nếu email hợp lệ, mã đặt lại đã được gửi tới ${masked(email)}.`,
      );
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl font-black">Quên mật khẩu</h1>
      <p className="mt-2 text-espresso-muted">
        Nhập email tài khoản để nhận mã đặt lại mật khẩu.
      </p>
      <form
        onSubmit={(event) => void submit(event)}
        className="mt-5 space-y-4 rounded-2xl border border-orange-100 bg-white p-6"
      >
        <label className="block text-sm font-semibold">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 block w-full rounded-lg border p-2"
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="rounded-lg bg-olive-bg p-3 text-sm text-olive"
          >
            {notice}
          </p>
        )}
        <button
          disabled={busy}
          className="w-full rounded-lg bg-terracotta px-4 py-2.5 font-bold text-white disabled:opacity-50"
        >
          {busy ? "Đang gửi..." : "Gửi mã"}
        </button>
        <Link
          to="/reset-password"
          state={{ email }}
          className="block text-center font-semibold text-terracotta"
        >
          Tôi đã có mã
        </Link>
      </form>
    </div>
  );
}

export function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(
    (location.state as { email?: string } | null)?.email || "",
  );
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword !== confirm) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api.completePasswordReset(email.trim(), code, newPassword);
      navigate("/login?passwordChanged=1", { replace: true });
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl font-black">Đặt lại mật khẩu</h1>
      <p className="mt-2 text-espresso-muted">
        Dùng mã 6 chữ số trong email. Mã chỉ dùng một lần và hết hạn sau 10
        phút.
      </p>
      <form
        onSubmit={(event) => void submit(event)}
        className="mt-5 space-y-4 rounded-2xl border border-orange-100 bg-white p-6"
      >
        <label className="block text-sm font-semibold">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 block w-full rounded-lg border p-2"
          />
        </label>
        <label className="block text-sm font-semibold">
          Mã đặt lại
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
            className="mt-1 block w-full rounded-lg border p-2"
          />
        </label>
        <label className="block text-sm font-semibold">
          Mật khẩu mới
          <input
            type="password"
            required
            minLength={12}
            maxLength={128}
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="mt-1 block w-full rounded-lg border p-2"
          />
        </label>
        <label className="block text-sm font-semibold">
          Xác nhận mật khẩu
          <input
            type="password"
            required
            minLength={12}
            maxLength={128}
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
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
          className="w-full rounded-lg bg-terracotta px-4 py-2.5 font-bold text-white disabled:opacity-50"
        >
          {busy ? "Đang lưu..." : "Đặt lại mật khẩu"}
        </button>
      </form>
    </div>
  );
}
