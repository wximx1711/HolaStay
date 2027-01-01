import { message } from "../utils/format";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { ErrorBox, Field } from "../components/common";
import { toast } from "../components/toast";

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [emailAvailable, setEmailAvailable] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    api
      .authFeatures()
      .then((features) => {
        if (active) setEmailAvailable(features.emailAvailable);
      })
      .catch(() => {
        if (active) setEmailAvailable(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") || "").trim();
    const password = String(data.get("password") || "");
    const displayName = String(data.get("displayName") || "").trim();
    const errors: Record<string, string> = {};
    if (
      !/^(?:[A-Za-z0-9_.-]{3,40}|[A-Za-z0-9_.+%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})$/.test(
        email,
      ) ||
      email.length > 320
    )
      errors.email =
        "Nhập email hoặc tên đăng nhập 3–40 ký tự gồm chữ không dấu, số, dấu chấm, gạch dưới hoặc gạch ngang.";
    if (!password) errors.password = "Nhập mật khẩu.";
    else if (
      mode === "register" &&
      (password.length < 12 || password.length > 128)
    )
      errors.password = "Mật khẩu cần 12–128 ký tự.";
    if (mode === "register" && (!displayName || displayName.length > 120))
      errors.displayName = "Nhập tên hiển thị tối đa 120 ký tự.";
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    setBusy(true);
    setError("");
    try {
      if (mode === "register") {
        const gmail = email.toLowerCase().endsWith("@gmail.com");
        if (gmail && emailAvailable === false) {
          setError(
            "Chưa thể gửi OTP. Hãy thử lại sau hoặc đăng ký bằng tên đăng nhập thường.",
          );
          return;
        }
        await api.register(email, password, displayName);
        if (!gmail) {
          navigate("/login");
          toast.info(
            "Đã tiếp nhận đăng ký. Hãy đăng nhập bằng thông tin của bạn.",
          );
          return;
        }
        navigate("/verify-email", { state: { email } });
        toast.info("Nếu tài khoản hợp lệ, mã xác thực đã được gửi tới email.");
      } else {
        const account = await api.login(email, password);
        window.dispatchEvent(new Event("holastay:auth"));
        navigate(account.role === "ADMIN" ? "/admin" : "/landlord");
        toast.success("Đăng nhập thành công.");
      }
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-orange-100 bg-white p-7 shadow-sm">
        <h1 className="text-3xl font-black">
          {mode === "login" ? "Đăng nhập" : "Đăng ký chủ trọ"}
        </h1>
        <p className="mt-2 text-sm text-espresso-muted">
          {mode === "login"
            ? "Truy cập trang quản lý bằng tài khoản của bạn."
            : "Dùng @gmail.com để xác thực và khôi phục mật khẩu bằng mã OTP. Tên đăng nhập thường hoặc email khác không nhận mã. Bạn vẫn có thể đổi mật khẩu khi đăng nhập."}
        </p>
        {mode === "register" && emailAvailable === false && (
          <p
            role="status"
            className="mt-4 rounded-lg bg-orange-50 p-3 text-sm text-terracotta"
          >
            Tạm ngừng gửi mã Gmail. Bạn vẫn có thể đăng ký bằng tên đăng nhập
            thường.
          </p>
        )}
        {new URLSearchParams(location.search).has("passwordChanged") && (
          <p className="mt-4 rounded-lg bg-olive-bg p-3 text-sm text-olive">
            Đã đổi mật khẩu. Hãy đăng nhập lại.
          </p>
        )}
        {error && (
          <div className="mt-4">
            <ErrorBox text={error} />
          </div>
        )}
        <form
          key={mode}
          onSubmit={submit}
          noValidate
          className="mt-6 space-y-4"
        >
          {mode === "register" && (
            <Field
              name="displayName"
              label="Tên hiển thị"
              required
              maxLength={120}
              autoComplete="name"
              error={fieldErrors.displayName}
              onInput={() =>
                setFieldErrors((current) => ({ ...current, displayName: "" }))
              }
            />
          )}
          <Field
            name="email"
            label="Tên đăng nhập hoặc email"
            type="text"
            required
            maxLength={320}
            autoComplete="username"
            error={fieldErrors.email}
            onInput={() =>
              setFieldErrors((current) => ({ ...current, email: "" }))
            }
          />
          <Field
            name="password"
            label="Mật khẩu"
            type="password"
            minLength={mode === "register" ? 12 : undefined}
            maxLength={128}
            autoComplete={
              mode === "register" ? "new-password" : "current-password"
            }
            error={fieldErrors.password}
            onInput={() =>
              setFieldErrors((current) => ({ ...current, password: "" }))
            }
            required
          />
          <button
            disabled={busy}
            className="w-full rounded-xl bg-terracotta px-4 py-3 font-bold text-white disabled:opacity-50"
          >
            {busy
              ? "Đang xử lý..."
              : mode === "login"
                ? "Đăng nhập"
                : "Tạo tài khoản"}
          </button>
        </form>
        {mode === "login" && (
          <p className="mt-4 text-sm">
            <Link to="/forgot-password" className="font-bold text-terracotta">
              Quên mật khẩu?
            </Link>
          </p>
        )}
        <p className="mt-5 text-sm">
          {mode === "login" ? (
            <>
              Chưa có tài khoản?{" "}
              <Link to="/register" className="font-bold text-terracotta">
                Đăng ký chủ trọ
              </Link>
            </>
          ) : (
            <>
              Đã có tài khoản?{" "}
              <Link to="/login" className="font-bold text-terracotta">
                Đăng nhập
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
