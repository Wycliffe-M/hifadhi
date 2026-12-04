import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen">
      <header className="bg-brand text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <span className="text-xl font-bold">Hifadhi</span>
          <div className="flex items-center gap-3">
            <span className="text-sm uppercase tracking-wide">{user.role}</span>
            <button
              type="button"
              onClick={logout}
              className="min-h-11 rounded-lg bg-white px-4 font-semibold text-brand"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
