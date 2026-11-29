import { Link } from "react-router-dom";
import { Home, ShieldCheck } from "lucide-react";
import type { Account } from "../services/api";

export function Brand({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2 text-xl font-black tracking-tight ${inverted ? "text-soft-ivory" : "text-espresso-dark"}`}
    >
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-terracotta text-soft-ivory">
        <Home size={20} />
      </span>
      <span>
        Hola<span className="text-warm-orange">Stay</span>
      </span>
    </Link>
  );
}

export function Field({
  name,
  label: fieldLabel,
  type = "text",
  required = false,
  minLength,
  maxLength,
  autoComplete,
  error,
  onInput,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  autoComplete?: string;
  error?: string;
  onInput?: () => void;
}) {
  return (
    <label className="block text-sm font-semibold">
      {fieldLabel}
      <input
        name={name}
        type={type}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        onInput={onInput}
        className={`mt-1 block w-full rounded-lg border px-3 py-2.5 outline-none focus:border-terracotta ${error ? "border-red-500" : "border-orange-200"}`}
      />
      {error && (
        <span
          id={`${name}-error`}
          className="mt-1 block text-xs font-normal text-red-700"
        >
          {error}
        </span>
      )}
    </label>
  );
}
export function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center text-espresso-muted">
      {text}
    </div>
  );
}
export function ErrorBox({
  text,
  onRetry,
}: {
  text: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
    >
      {text}
      {onRetry && (
        <button onClick={onRetry} className="ml-3 font-bold underline">
          Thử lại
        </button>
      )}
    </div>
  );
}
export function AccessGate({ account }: { account: Account | null }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <ShieldCheck className="mx-auto text-terracotta" size={40} />
      <h1 className="mt-4 text-2xl font-bold">Không có quyền truy cập</h1>
      <p className="mt-2 text-espresso-muted">
        {account
          ? "Tài khoản này không có quyền vào trang quản lý này."
          : "Vui lòng đăng nhập để tiếp tục."}
      </p>
      <Link
        to={account ? "/" : "/login"}
        className="mt-5 inline-block rounded-lg bg-terracotta px-5 py-2 text-white"
      >
        {account ? "Về trang chủ" : "Đăng nhập"}
      </Link>
    </div>
  );
}
export function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">Không tìm thấy trang</h1>
      <Link to="/" className="mt-4 inline-block text-terracotta">
        Về trang chủ
      </Link>
    </div>
  );
}
