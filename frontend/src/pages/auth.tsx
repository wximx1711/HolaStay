import { message } from "../utils/format";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { ErrorBox, Field } from "../components/common";

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const account =
        mode === "register"
          ? await api.register(
              String(data.get("email")),
              String(data.get("password")),
              String(data.get("displayName")),
            )
          : await api.login(
              String(data.get("email")),
              String(data.get("password")),
            );
      if (mode === "register") navigate("/login?registered=1");
      else {
        window.dispatchEvent(new Event("holastay:auth"));
        navigate(account.role === "ADMIN" ? "/admin" : "/landlord");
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
            : "Tạo tài khoản để đăng tin và quản lý phòng."}
        </p>
        {new URLSearchParams(location.search).has("registered") && (
          <p className="mt-4 rounded-lg bg-olive-bg p-3 text-sm text-olive">
            Đăng ký thành công. Hãy đăng nhập.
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
        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === "register" && (
            <Field name="displayName" label="Tên hiển thị" required />
          )}
          <Field name="email" label="Email" type="email" required />
          <Field
            name="password"
            label="Mật khẩu"
            type="password"
            minLength={mode === "register" ? 12 : undefined}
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
