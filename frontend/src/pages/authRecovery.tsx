import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api, ApiError } from "../services/api";
import { message } from "../utils/format";
import { toast } from "../components/toast";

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
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);
  const verify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      errors.email = "Nhập email hợp lệ.";
    if (!/^\d{6}$/.test(code)) errors.code = "Nhập mã gồm đúng 6 chữ số.";
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    setBusy(true);
    setError("");
    try {
      await api.verifyEmail(email.trim(), code);
      navigate("/login?verified=1", { replace: true });
      toast.success("Email đã được xác thực. Bạn có thể đăng nhập.");
    } catch (err) {
      if (err instanceof ApiError && err.status === 400)
        setFieldErrors({ code: "Mã không đúng hoặc đã hết hạn." });
      else setError(message(err));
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
      toast.info("Yêu cầu gửi lại mã đã được ghi nhận.");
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
        noValidate
        className="mt-5 space-y-4 rounded-2xl border border-orange-100 bg-white p-6"
      >
        <label className="block text-sm font-semibold">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setFieldErrors((current) => ({ ...current, email: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? "verify-email-error" : undefined
            }
            autoComplete="email"
            className="mt-1 block w-full rounded-lg border p-2"
          />
          {fieldErrors.email && (
            <span
              id="verify-email-error"
              role="alert"
              className="mt-1 block text-xs text-red-700"
            >
              {fieldErrors.email}
            </span>
          )}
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
            onChange={(event) => {
              setCode(event.target.value.replace(/\D/g, ""));
              setFieldErrors((current) => ({ ...current, code: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.code)}
            aria-describedby={
              fieldErrors.code ? "verify-code-error" : undefined
            }
            className="mt-1 block w-full rounded-lg border p-2 tracking-widest"
          />
          {fieldErrors.code && (
            <span
              id="verify-code-error"
              role="alert"
              className="mt-1 block text-xs text-red-700"
            >
              {fieldErrors.code}
            </span>
          )}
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
      setNotice("");
      if (!email.trim().toLowerCase().endsWith("@gmail.com")) {
        setError(
          "Chỉ Gmail đã xác thực mới nhận được mã. Nếu còn đăng nhập, hãy đổi mật khẩu tại Tài khoản.",
        );
        return;
      }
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
        Nhập địa chỉ @gmail.com đã xác thực để nhận mã đặt lại mật khẩu.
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
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      errors.email = "Nhập email hợp lệ.";
    if (!/^\d{6}$/.test(code)) errors.code = "Nhập mã gồm đúng 6 chữ số.";
    if (newPassword.length < 12 || newPassword.length > 128)
      errors.newPassword = "Mật khẩu cần 12–128 ký tự.";
    if (newPassword !== confirm)
      errors.confirm = "Mật khẩu xác nhận không khớp.";
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    setBusy(true);
    setError("");
    try {
      await api.completePasswordReset(email.trim(), code, newPassword);
      navigate("/login?passwordChanged=1", { replace: true });
      toast.success("Đã đặt lại mật khẩu. Hãy đăng nhập bằng mật khẩu mới.");
    } catch (err) {
      if (err instanceof ApiError && err.status === 400)
        setFieldErrors({ code: "Mã không đúng hoặc đã hết hạn." });
      else setError(message(err));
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
        noValidate
        className="mt-5 space-y-4 rounded-2xl border border-orange-100 bg-white p-6"
      >
        <label className="block text-sm font-semibold">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setFieldErrors((current) => ({ ...current, email: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? "reset-email-error" : undefined
            }
            className="mt-1 block w-full rounded-lg border p-2"
          />
          {fieldErrors.email && (
            <span
              id="reset-email-error"
              role="alert"
              className="mt-1 block text-xs text-red-700"
            >
              {fieldErrors.email}
            </span>
          )}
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
            onChange={(event) => {
              setCode(event.target.value.replace(/\D/g, ""));
              setFieldErrors((current) => ({ ...current, code: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.code)}
            aria-describedby={fieldErrors.code ? "reset-code-error" : undefined}
            className="mt-1 block w-full rounded-lg border p-2"
          />
          {fieldErrors.code && (
            <span
              id="reset-code-error"
              role="alert"
              className="mt-1 block text-xs text-red-700"
            >
              {fieldErrors.code}
            </span>
          )}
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
            onChange={(event) => {
              setNewPassword(event.target.value);
              setFieldErrors((current) => ({
                ...current,
                newPassword: "",
                confirm: "",
              }));
            }}
            aria-invalid={Boolean(fieldErrors.newPassword)}
            aria-describedby={
              fieldErrors.newPassword ? "reset-password-error" : undefined
            }
            className="mt-1 block w-full rounded-lg border p-2"
          />
          {fieldErrors.newPassword && (
            <span
              id="reset-password-error"
              role="alert"
              className="mt-1 block text-xs text-red-700"
            >
              {fieldErrors.newPassword}
            </span>
          )}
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
            onChange={(event) => {
              setConfirm(event.target.value);
              setFieldErrors((current) => ({ ...current, confirm: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.confirm)}
            aria-describedby={
              fieldErrors.confirm ? "reset-confirm-error" : undefined
            }
            className="mt-1 block w-full rounded-lg border p-2"
          />
          {fieldErrors.confirm && (
            <span
              id="reset-confirm-error"
              role="alert"
              className="mt-1 block text-xs text-red-700"
            >
              {fieldErrors.confirm}
            </span>
          )}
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
