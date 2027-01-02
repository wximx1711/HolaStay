import { useEffect, useState } from "react";
import { BrowserRouter, Link, NavLink, Route, Routes } from "react-router-dom";
import { LogOut } from "lucide-react";
import { api, ApiError, type Account } from "./services/api";
import { AccessGate, Brand, NotFound } from "./components/common";
import { AssistantWidget } from "./components/AssistantWidget";
import { ToastHost } from "./components/ToastHost";
import { toast } from "./components/toast";
import { Landing } from "./pages/landing";
import { Discovery } from "./pages/discovery";
import { RoomDetail } from "./pages/roomDetail";
import { ViewingStatus } from "./pages/ViewingStatus";
import { AuthPage } from "./pages/auth";
import { LandlordDashboard } from "./pages/landlord";
import { AdminDashboard } from "./pages/admin";
import { MovingPage } from "./pages/moving";
import { AccountPage } from "./pages/account";
import {
  VerifyEmailPage,
  ForgotPasswordPage,
  ResetPasswordPage,
} from "./pages/authRecovery";

function Layout({
  account,
  onLogout,
}: {
  account: Account | null;
  onLogout: () => Promise<void>;
}) {
  return (
    <div className="min-h-screen bg-soft-ivory-light text-dark-espresso">
      <a className="skip-link" href="#main-content">
        Bỏ qua điều hướng
      </a>
      <header className="sticky top-0 z-20 border-b border-orange-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Brand />
          <nav
            aria-label="Điều hướng chính"
            className="flex w-full items-center justify-between gap-2 text-sm font-semibold sm:w-auto sm:gap-5"
          >
            <NavLink
              to="/rooms"
              className={({ isActive }) =>
                isActive ? "text-terracotta" : "hover:text-terracotta"
              }
            >
              Tìm phòng
            </NavLink>
            <NavLink to="/moving">Chuyển trọ</NavLink>
            {!account && <Link to="/register">Đăng tin</Link>}
            {account && (
              <NavLink
                to="/account"
                className={({ isActive }) =>
                  isActive ? "text-terracotta" : "hover:text-terracotta"
                }
              >
                Tài khoản
              </NavLink>
            )}
            {account && (
              <NavLink
                to={account.role === "ADMIN" ? "/admin" : "/landlord"}
                className={({ isActive }) =>
                  isActive ? "text-terracotta" : "hover:text-terracotta"
                }
              >
                Quản lý
              </NavLink>
            )}
            {account ? (
              <button
                aria-label="Đăng xuất"
                onClick={onLogout}
                className="inline-flex items-center gap-1 rounded-xl border border-orange-200 px-3 py-2 hover:bg-orange-50"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            ) : (
              <Link
                to="/login"
                className="rounded-xl bg-terracotta px-4 py-2 text-white hover:bg-terracotta-hover"
              >
                Đăng nhập
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/rooms" element={<Discovery />} />
          <Route path="/viewing-status" element={<ViewingStatus />} />
          <Route
            path="/rooms/:id"
            element={<RoomDetail role={account?.role} />}
          />
          <Route path="/moving" element={<MovingPage />} />
          <Route
            path="/account"
            element={
              account ? <AccountPage /> : <AccessGate account={account} />
            }
          />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/landlord"
            element={
              account?.role === "LANDLORD" ? (
                <LandlordDashboard />
              ) : (
                <AccessGate account={account} />
              )
            }
          />
          <Route
            path="/admin"
            element={
              account?.role === "ADMIN" ? (
                <AdminDashboard />
              ) : (
                <AccessGate account={account} />
              )
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <AssistantWidget />
      <ToastHost />
      <footer className="mt-16 border-t border-orange-100 bg-espresso-dark px-4 py-8 text-center text-sm text-orange-100">
        <Brand inverted />
        <Link className="mt-4 block underline" to="/viewing-status">
          Tra cứu lịch xem phòng
        </Link>
        <p className="mt-3">Tìm trọ rõ ràng, sống ở Hòa Lạc dễ dàng.</p>
        <p className="mt-1 text-orange-200">
          Thông tin xác minh chỉ hiển thị khi đã được kiểm tra.
        </p>
        <Link
          to="/moving"
          className="mt-3 inline-block font-semibold text-orange-200 underline"
        >
          Hỗ trợ chuyển trọ
        </Link>
      </footer>
    </div>
  );
}

function App() {
  const [account, setAccount] = useState<Account | null>(null);
  useEffect(() => {
    let active = true;
    const load = () =>
      api
        .me()
        .then((value) => {
          if (active) setAccount(value);
        })
        .catch((err) => {
          if (active && err instanceof ApiError && err.status === 401)
            setAccount(null);
        });
    load();
    window.addEventListener("holastay:auth", load);
    return () => {
      active = false;
      window.removeEventListener("holastay:auth", load);
    };
  }, []);
  const logout = async () => {
    try {
      await api.logout();
      setAccount(null);
      window.location.assign("/");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Không thể đăng xuất. Hãy thử lại.",
      );
    }
  };
  return (
    <BrowserRouter>
      <Layout account={account} onLogout={logout} />
    </BrowserRouter>
  );
}
export default App;
